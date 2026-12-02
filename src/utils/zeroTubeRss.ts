import {
  ZeroTube,
  isZeroTubeNativeAvailable,
  type WhitelistedChannel,
  type ZeroTubeSearchVideo,
} from '../plugins/zeroTube';
import { extractYouTubeChannelId, extractYouTubeVideoId, isYouTubeShortsUrl } from './zeroTubeWhitelist';

const STORAGE_KEY_RSS_CACHE = 'zero_tube_rss_cache_v1';
const RSS_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export interface RssFeedVideo extends ZeroTubeSearchVideo {
  publishedAtMs: number;
}

interface RssCachePayload {
  fetchedAt: number;
  channelSignature: string;
  videos: RssFeedVideo[];
}

export function formatRelativePublishedDate(isoOrMs: string | number): string {
  const ms = typeof isoOrMs === 'number' ? isoOrMs : Date.parse(isoOrMs);
  if (!Number.isFinite(ms) || ms <= 0) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function getTagText(parent: Element, localTagName: string): string {
  const byTag = parent.getElementsByTagName(localTagName);
  if (byTag.length > 0 && byTag[0].textContent) {
    return byTag[0].textContent.trim();
  }
  const all = parent.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (el.localName === localTagName && el.textContent) {
      return el.textContent.trim();
    }
  }
  return '';
}

function getThumbnailFromEntry(entry: Element, videoId: string): string {
  const all = entry.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (el.localName === 'thumbnail') {
      const url = el.getAttribute('url');
      if (url) return url;
    }
  }
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function getViewsFromEntry(entry: Element): number {
  const all = entry.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (el.localName === 'statistics') {
      const views = Number(el.getAttribute('views') || '0');
      if (Number.isFinite(views) && views > 0) return views;
    }
  }
  return 0;
}

export function parseYouTubeAtomXml(
  xml: string,
  channel: WhitelistedChannel
): RssFeedVideo[] {
  if (!xml || typeof DOMParser === 'undefined') return [];
  try {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length > 0) return [];

    const entries = Array.from(doc.getElementsByTagName('entry'));
    const out: RssFeedVideo[] = [];

    for (const entry of entries) {
      const linkEl = Array.from(entry.getElementsByTagName('link')).find(
        (l) => !l.getAttribute('rel') || l.getAttribute('rel') === 'alternate'
      );
      const href = linkEl?.getAttribute('href') || '';
      if (href && isYouTubeShortsUrl(href)) continue;

      const rawVid = getTagText(entry, 'videoId') || extractYouTubeVideoId(href) || '';
      const videoId = extractYouTubeVideoId(rawVid);
      if (!videoId) continue;

      const title = getTagText(entry, 'title');
      if (!title) continue;

      const publishedStr = getTagText(entry, 'published') || getTagText(entry, 'updated');
      const publishedAtMs = publishedStr ? Date.parse(publishedStr) || 0 : 0;
      const authorName = getTagText(entry, 'name') || channel.name;
      const channelId =
        extractYouTubeChannelId(getTagText(entry, 'channelId')) ||
        extractYouTubeChannelId(channel.id) ||
        channel.id;

      out.push({
        videoId,
        url: href || `https://www.youtube.com/watch?v=${videoId}`,
        title,
        uploaderName: authorName,
        uploaderUrl: channel.url,
        uploaderChannelId: channelId,
        uploaderHandle: channel.handle,
        duration: -1, // Atom RSS does not include video duration; resolved on playback
        thumbnailUrl: getThumbnailFromEntry(entry, videoId),
        viewCount: getViewsFromEntry(entry),
        textualUploadDate: publishedAtMs > 0 ? formatRelativePublishedDate(publishedAtMs) : 'RSS',
        isLive: false,
        publishedAtMs,
      });
    }

    return out;
  } catch {
    return [];
  }
}

function buildChannelSignature(channels: WhitelistedChannel[]): string {
  return channels
    .map((c) => extractYouTubeChannelId(c.id) || extractYouTubeChannelId(c.url))
    .filter(Boolean)
    .sort()
    .join(',');
}

export function getCachedRssFeed(channels: WhitelistedChannel[]): RssFeedVideo[] | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RSS_CACHE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RssCachePayload;
    if (!parsed || !Array.isArray(parsed.videos)) return null;
    if (parsed.channelSignature !== buildChannelSignature(channels)) return null;
    if (Date.now() - parsed.fetchedAt > RSS_CACHE_TTL_MS) return null;
    return parsed.videos;
  } catch {
    return null;
  }
}

function saveCachedRssFeed(channels: WhitelistedChannel[], videos: RssFeedVideo[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const payload: RssCachePayload = {
      fetchedAt: Date.now(),
      channelSignature: buildChannelSignature(channels),
      videos: videos.slice(0, 120),
    };
    localStorage.setItem(STORAGE_KEY_RSS_CACHE, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchWhitelistedRssFeed(
  channels: WhitelistedChannel[],
  forceRefresh = false
): Promise<{ videos: RssFeedVideo[]; fromCache: boolean }> {
  const withIds = channels
    .map((ch) => ({
      ch,
      cid: extractYouTubeChannelId(ch.id) || extractYouTubeChannelId(ch.url),
    }))
    .filter((item) => Boolean(item.cid));

  if (withIds.length === 0) {
    return { videos: [], fromCache: false };
  }

  if (!forceRefresh) {
    const cached = getCachedRssFeed(channels);
    if (cached) {
      return { videos: cached, fromCache: true };
    }
  }

  if (!isZeroTubeNativeAvailable()) {
    // Web preview has no native CORS-free fetcher; return stale cache if available
    const cached = getCachedRssFeed(channels);
    return { videos: cached || [], fromCache: true };
  }

  const channelById = new Map<string, WhitelistedChannel>();
  for (const { ch, cid } of withIds) {
    channelById.set(cid, ch);
  }

  const res = await ZeroTube.fetchChannelRssFeeds({
    channelIds: Array.from(channelById.keys()),
  });

  const merged: RssFeedVideo[] = [];
  const seen = new Set<string>();

  for (const feed of res.feeds || []) {
    const ch = channelById.get(feed.channelId);
    if (!ch) continue;
    const parsed = parseYouTubeAtomXml(feed.xml, ch);
    for (const item of parsed) {
      if (!seen.has(item.videoId)) {
        seen.add(item.videoId);
        merged.push(item);
      }
    }
  }

  merged.sort((a, b) => (b.publishedAtMs || 0) - (a.publishedAtMs || 0));
  saveCachedRssFeed(channels, merged);
  return { videos: merged, fromCache: false };
}

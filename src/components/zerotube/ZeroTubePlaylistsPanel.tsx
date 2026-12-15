import React, { useState } from 'react';
import { FolderPlus, ListVideo, Play, Plus, Trash2, Check, ListPlus, X } from '../../icons';
import type { ActiveLecturePayload } from './ZeroTubeVideoCard';
import type { StudyPlaylist } from '../../utils/zeroTubeLibrary';
import { formatDurationSeconds, type VideoWatchProgress } from '../../utils/zeroTubeWhitelist';

interface ZeroTubePlaylistsPanelProps {
  playlists: StudyPlaylist[];
  activeLecture: ActiveLecturePayload | null;
  progressMap: Record<string, VideoWatchProgress>;
  onCreatePlaylist: (name: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onToggleLectureInPlaylist: (playlistId: string, lecture: ActiveLecturePayload) => void;
  onRemoveFromPlaylist: (playlistId: string, videoId: string) => void;
  onPlayLecture: (lecture: ActiveLecturePayload) => void;
  onEnqueuePlaylist: (playlist: StudyPlaylist) => void;
}

export const ZeroTubePlaylistsPanel: React.FC<ZeroTubePlaylistsPanelProps> = ({
  playlists,
  activeLecture,
  progressMap,
  onCreatePlaylist,
  onDeletePlaylist,
  onToggleLectureInPlaylist,
  onRemoveFromPlaylist,
  onPlayLecture,
  onEnqueuePlaylist,
}) => {
  const [newName, setNewName] = useState('');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>(
    playlists[0]?.id || ''
  );

  const activePlaylist =
    playlists.find((p) => p.id === selectedPlaylistId) || playlists[0] || null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreatePlaylist(newName.trim());
    setNewName('');
  };

  return (
    <div className="liquid-glass rounded-2xl p-3.5 space-y-3 animate-fadeIn">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListVideo size={14} style={{ color: 'var(--accent-primary)' }} />
          <span
            className="text-[11px] font-mono font-bold uppercase tracking-wider"
            style={{ color: 'var(--text-primary)' }}
          >
            Local Study Playlists ({playlists.length})
          </span>
        </div>
        <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
          Offline · No Login
        </span>
      </div>

      {/* Create playlist input */}
      <form onSubmit={handleCreate} className="flex gap-1.5">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New playlist (e.g. Exam Prep, DSA)..."
          maxLength={48}
          className="flex-1 min-w-0 px-3 py-1.5 rounded-xl text-xs focus:outline-none"
          style={{
            backgroundColor: 'var(--bg-input)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          className="px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40 liquid-spring shrink-0"
          style={
            {
              backgroundColor: 'rgba(244, 63, 94, 0.22)',
              color: '#FFE4E6',
              border: '1px solid rgba(244, 63, 94, 0.36)',
              boxShadow:
                'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 6px 18px -4px rgba(0, 0, 0, 0.45)',
              '--btn-rim-color': '#F43F5E',
            } as React.CSSProperties
          }
        >
          <FolderPlus size={12} />
          <span>Create</span>
        </button>
      </form>

      {/* Quick save active lecture into any playlist */}
      {activeLecture && playlists.length > 0 && (
        <div
          className="rounded-xl p-2 flex flex-wrap items-center gap-1.5"
          style={{
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span
            className="text-[10px] font-mono font-semibold mr-1 truncate max-w-[160px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            Save &ldquo;{activeLecture.title}&rdquo;:
          </span>
          {playlists.map((pl) => {
            const isIn = pl.items.some((i) => i.videoId === activeLecture.videoId);
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => onToggleLectureInPlaylist(pl.id, activeLecture)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 cursor-pointer liquid-spring ${
                  isIn ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
                style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
              >
                {isIn ? <Check size={10} /> : <Plus size={10} />}
                <span>{pl.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Playlist selector pills */}
      {playlists.length === 0 ? (
        <p className="text-[11px] py-2 text-center" style={{ color: 'var(--text-muted)' }}>
          Create a local study playlist to organize lectures by subject or exam.
        </p>
      ) : (
        <>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {playlists.map((pl) => {
              const isSel = activePlaylist?.id === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setSelectedPlaylistId(pl.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer liquid-spring ${
                    isSel ? 'liquid-pill-active' : 'liquid-pill-inactive'
                  }`}
                  style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                >
                  {pl.name} ({pl.items.length})
                </button>
              );
            })}
          </div>

          {activePlaylist && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {activePlaylist.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {activePlaylist.items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onEnqueuePlaylist(activePlaylist)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer liquid-pill-inactive liquid-spring"
                      style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                    >
                      <ListPlus size={11} />
                      <span>Queue All</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete playlist ${activePlaylist.name}`}
                    onClick={() => onDeletePlaylist(activePlaylist.id)}
                    className="p-1.5 rounded-full cursor-pointer opacity-70 hover:opacity-100 liquid-pill-inactive"
                    style={
                      {
                        color: 'var(--text-muted)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties
                    }
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>

              {activePlaylist.items.length === 0 ? (
                <p className="text-[11px] py-2" style={{ color: 'var(--text-muted)' }}>
                  No lectures in this playlist yet. Play a video or tap + Playlist on any card.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                  {activePlaylist.items.map((lec) => {
                    const prog = progressMap[lec.videoId];
                    const hasProg = prog && prog.currentTime >= 3;
                    return (
                      <div
                        key={lec.videoId}
                        className="flex items-center gap-2.5 p-2 rounded-xl"
                        style={{
                          backgroundColor: 'var(--bg-primary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <button
                          type="button"
                          data-no-rim="true"
                          onClick={() =>
                            onPlayLecture({
                              videoId: lec.videoId,
                              url: lec.url,
                              title: lec.title,
                              uploaderName: lec.uploaderName,
                              uploaderChannelId: lec.uploaderChannelId,
                              uploaderHandle: lec.uploaderHandle,
                              duration: lec.duration,
                              thumbnailUrl: lec.thumbnailUrl,
                              isLive: Boolean(lec.isLive),
                            })
                          }
                          className="flex items-center gap-2.5 flex-1 min-w-0 rounded-lg text-left cursor-pointer"
                        >
                          <div className="w-14 aspect-video rounded-lg overflow-hidden shrink-0 relative bg-black/30">
                            {lec.thumbnailUrl ? (
                              <img
                                src={lec.thumbnailUrl}
                                alt={lec.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Play size={12} style={{ color: 'var(--accent-primary)' }} />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-[11px] font-semibold line-clamp-1"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {lec.title}
                            </p>
                            <p
                              className="text-[10px] font-mono truncate"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {lec.uploaderName}
                              {lec.duration > 0 ? ` · ${formatDurationSeconds(lec.duration, lec.isLive)}` : ''}
                              {hasProg ? ` · Resume ${formatDurationSeconds(prog.currentTime)}` : ''}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${lec.title} from ${activePlaylist.name}`}
                          onClick={() => onRemoveFromPlaylist(activePlaylist.id, lec.videoId)}
                          className="p-1.5 rounded-full cursor-pointer opacity-60 hover:opacity-100 shrink-0"
                          style={
                            {
                              color: 'var(--text-muted)',
                              '--btn-rim-color': '#F43F5E',
                            } as React.CSSProperties
                          }
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import type { OccasionBag } from '../types';
import { resolveAppBrandVisual } from '../utils/appBrandColors';
import { haptics } from '../utils/haptics';
import {
  Shield,
  Briefcase,
  Search,
  Plus,
  Lock,
  Cpu,
  EyeOff,
  Info,
} from '../icons';

interface AetherialBagsViewProps {
  bags: OccasionBag[];
  activeBagId: string;
  onSelectActiveBag: (id: string) => void;
  onToggleBagApp: (bagId: string, app: any) => void;
  onOpenBagDrawer: () => void;
}

export const AetherialBagsView: React.FC<AetherialBagsViewProps> = ({
  bags,
  activeBagId,
  onSelectActiveBag,
  onToggleBagApp,
  onOpenBagDrawer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const activeBag = bags.find((b) => b.id === activeBagId) || bags[0];
  const otherBags = bags.filter((b) => b.id !== activeBag?.id);

  const suggestedSubstitutions = [
    { name: 'Kindle Reader', initial: 'K', color: '#0284C7' },
    { name: 'Termius SSH', initial: 'T', color: '#10B981' },
    { name: 'Goodnotes', initial: 'G', color: '#8B5CF6' },
    { name: 'Desmos Math', initial: 'D', color: '#F59E0B' },
  ];

  return (
    <div className="flex-1 flex flex-col relative w-full px-4 sm:px-6 pt-4 pb-28 select-none font-sans text-[var(--zn-text-primary,#F7F7FA)] space-y-4">
      {/* Header Section with Zen Halo Visual Motif */}
      <div className="relative overflow-hidden rounded-2xl zn-card p-5 shadow-xl">
        <div className="flex items-start justify-between relative z-10">
          <div className="space-y-1.5 max-w-[82%]">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E03A8C]/15 text-[#E03A8C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E03A8C] animate-ping" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Perimeter Control</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--zn-text-primary,#F7F7FA)] tracking-tight">
              Study Occasion Bags
            </h1>
            <p className="text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] leading-relaxed">
              Curate up to 3 essential study apps per focus mode. Everything else stays strictly shielded in the void.
            </p>
          </div>

          {/* Minimal Focus Halo Symbol */}
          <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-white/[0.06] shadow-md border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] shrink-0">
            <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
              <circle
                className="text-white/[0.08]"
                cx="20"
                cy="20"
                fill="none"
                r="15"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              <circle
                className="text-[#E03A8C] drop-shadow-[0_0_8px_rgba(224,58,140,0.7)]"
                cx="20"
                cy="20"
                fill="none"
                r="15"
                stroke="currentColor"
                strokeDasharray="94.2"
                strokeDashoffset="24"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </svg>
            <div className="absolute w-2.5 h-2.5 rounded-full bg-[#E03A8C] shadow-[0_0_10px_#E03A8C]" />
          </div>
        </div>

        {/* Quick Status Pill Row */}
        <div className="mt-4 pt-3 border-t border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] text-xs">
            <Shield size={14} className="text-[#19C39C]" />
            <span>Active Shield: {activeBag?.name}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] text-xs">
            <Lock size={14} className="text-[#E03A8C]" />
            <span>Lock: Level 3 Hardbound</span>
          </div>
        </div>
      </div>

      {/* Configured Bags Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Briefcase size={18} className="text-[#E03A8C]" />
            <h2 className="text-base font-bold text-[var(--zn-text-primary,#F7F7FA)]">Configured Bags</h2>
          </div>
          <span className="text-[11px] font-semibold text-[var(--zn-text-muted,rgba(247,247,250,0.40))] uppercase tracking-wider">
            {bags.length} Ready
          </span>
        </div>

        {/* Active Bag Card */}
        {activeBag && (
          <div className="relative overflow-hidden rounded-2xl zn-card p-5 shadow-2xl border border-[#E03A8C]/40 transition-all">
            <div className="relative z-10 flex flex-col space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Briefcase size={18} className="text-[#E03A8C]" />
                    <h3 className="text-base font-bold text-[var(--zn-text-primary,#F7F7FA)]">{activeBag.name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-[#E03A8C]/20 text-[#E03A8C] font-semibold text-[10px]">
                      Strict Lock
                    </span>
                    <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">•</span>
                    <span className="text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] text-[11px]">
                      {activeBag.apps?.length || 0} Apps Allowed
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#19C39C]/20 text-[#19C39C] text-[11px] font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#19C39C]" />
                  Active now
                </span>
              </div>

              {/* Allowed Apps List */}
              <div className="space-y-2 pt-1">
                {(activeBag.apps || []).map((app) => {
                  const brand = resolveAppBrandVisual(app);
                  return (
                    <div
                      key={app.packageName}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shadow-inner select-none"
                          style={{
                            backgroundColor: brand.bgColor,
                            color: brand.textColor,
                            border: `1px solid ${brand.borderColor}`,
                          }}
                        >
                          {brand.initial}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)]">{app.appName}</p>
                          <p className="text-[10px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">{app.packageName}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          haptics.tick(700);
                          onToggleBagApp(activeBag.id, app);
                        }}
                        className="w-12 h-6 rounded-full flex items-center p-0.5 transition-colors shadow-[0_0_12px_rgba(224,58,140,0.45)] cursor-pointer"
                        style={{
                          background:
                            'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
                        }}
                        title="Toggle whitelist"
                      >
                        <span className="w-5 h-5 rounded-full bg-white transform translate-x-6 transition-transform shadow-sm" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Shielded Summary Footer */}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">
                <Shield size={16} className="text-[#FF8A4C] shrink-0" />
                <p>
                  <strong className="text-[var(--zn-text-primary,#F7F7FA)]">Shielded:</strong> Instagram, TikTok, YouTube, Reddit &amp; entertainment apps are intercepted.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Other Bags Cards */}
        {otherBags.map((bag) => (
          <div
            key={bag.id}
            className="relative overflow-hidden rounded-2xl zn-card p-4 shadow-lg hover:border-white/20 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Briefcase size={18} className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]" />
              <div>
                <h3 className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">{bag.name}</h3>
                <p className="text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">
                  {bag.apps?.length || 0} apps configured
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                haptics.tick(700);
                onSelectActiveBag(bag.id);
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] text-[var(--zn-text-primary,#F7F7FA)] hover:bg-[#E03A8C] hover:text-white transition-all text-xs font-semibold cursor-pointer active:scale-95"
            >
              Switch Bag
            </button>
          </div>
        ))}
      </div>

      {/* Curate App Slots & Suggested Substitutions */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Plus size={18} className="text-[#E03A8C]" />
            <h2 className="text-base font-bold text-[var(--zn-text-primary,#F7F7FA)]">Curate App Slots</h2>
          </div>
          <span className="text-xs text-[#E03A8C] font-semibold">
            {activeBag?.apps?.length || 0} / 3 Allowed
          </span>
        </div>

        {/* Tactile App Search Bar */}
        <div className="relative flex items-center">
          <Search size={18} className="absolute left-4 text-[var(--zn-text-muted,rgba(247,247,250,0.40))]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search installed apps to substitute slot..."
            className="w-full h-12 pl-11 pr-4 rounded-full bg-white/[0.05] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] text-[var(--zn-text-primary,#F7F7FA)] placeholder-[var(--zn-text-muted,rgba(247,247,250,0.40))] text-xs focus:outline-none focus:border-[#E03A8C] transition-all shadow-inner"
          />
        </div>

        {/* Suggested Substitutions Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {suggestedSubstitutions.map((sub) => (
            <button
              key={sub.name}
              type="button"
              onClick={onOpenBagDrawer}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--zn-surface-pill,rgba(255,255,255,0.055))] hover:bg-white/[0.1] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] hover:text-[var(--zn-text-primary,#F7F7FA)] whitespace-nowrap active:scale-95 transition-all border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] cursor-pointer text-xs"
            >
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style={{ backgroundColor: sub.color }}
              >
                {sub.initial}
              </span>
              <span>{sub.name}</span>
              <Plus size={12} className="text-[#E03A8C]" />
            </button>
          ))}
        </div>

        {/* Create Custom Bag CTA */}
        <button
          type="button"
          onClick={onOpenBagDrawer}
          className="w-full py-3.5 px-4 rounded-2xl zn-card hover:bg-white/[0.08] active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-[var(--zn-text-primary,#F7F7FA)] cursor-pointer shadow-md font-semibold text-xs tracking-wide"
        >
          <Plus size={18} className="text-[#E03A8C]" />
          <span>Manage Bags &amp; Whitelists</span>
        </button>
      </div>

      {/* Hardware Watchdog Sentinel Card */}
      <div className="relative overflow-hidden rounded-2xl zn-card p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu size={20} className="text-[#19C39C]" />
            <h2 className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">Hardware Watchdog</h2>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#19C39C]/20 text-[#19C39C] text-[10px] font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#19C39C]" />
            Active Guard
          </span>
        </div>

        <div className="space-y-2.5">
          {/* Sentinel 1 */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]">
            <div className="w-8 h-8 rounded-full bg-[#19C39C]/20 flex items-center justify-center text-[#19C39C] shrink-0 mt-0.5">
              <Shield size={16} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)]">Accessibility Shield</p>
              <p className="text-[11px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] leading-relaxed">
                Reboot-proof kernel sentinel. Re-engages focus mode automatically within 1.2s of any device restart.
              </p>
            </div>
          </div>

          {/* Sentinel 2 */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]">
            <div className="w-8 h-8 rounded-full bg-[#7B42F6]/20 flex items-center justify-center text-[#E03A8C] shrink-0 mt-0.5">
              <EyeOff size={16} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)]">Anti-Scroll Interception</p>
              <p className="text-[11px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] leading-relaxed">
                Closes Reels, TikTok feeds, and Reddit loops instantly with a tranquil calm-breath interstitial prompt.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">
          <Info size={14} className="shrink-0" />
          <span>To modify whitelists mid-session, a 60-second breathing friction pause is enforced.</span>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import type { AppLockRuleConfig, BagApp, NativeEnvironmentSecurity, OccasionBag } from '../types';
import {
  formatRuleSummary,
  resolveEffectiveAppRuleConfig,
  isSystemCustomizationPackage,
} from '../utils/bagAppConfig';
import { BagAppConfigModal } from './BagAppConfigModal';
import { ObsidianCard } from './ObsidianCard';
import { JitterSearchReveal } from './JitterElements';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { haptics } from '../utils/haptics';
import {
  Briefcase,
  X,
  Phone,
  MessageSquare,
  Check,
  Plus,
  RefreshCw,
  Edit3,
  Trash2,
  ShieldAlert,
  Lock,
  SlidersHorizontal,
} from '../icons';

interface BagDrawerModalProps {
  isOpen: boolean;
  bags: OccasionBag[];
  activeBagId: string;
  installedApps: BagApp[];
  environmentSecurity?: NativeEnvironmentSecurity;
  onClose: () => void;
  onSelectActiveBag: (id: string) => void;
  onUpdateBag: (bagId: string, updater: (bag: OccasionBag) => OccasionBag) => void;
  onToggleBagApp: (bagId: string, app: BagApp) => void;
  onUpdateBagAppRule: (bagId: string, app: BagApp, ruleConfig: AppLockRuleConfig) => boolean;
  onCreateCustomBag: (name: string, occasionLabel?: string) => OccasionBag | null;
  onDeleteCustomBag: (bagId: string) => boolean;
  onRefreshInstalledApps: () => void;
}

const QUICK_BAG_TEMPLATES: Array<{ name: string; note: string }> = [
  { name: 'Deep Study', note: 'Exam & lectures' },
  { name: 'Monk Mode', note: 'Zero noise sprint' },
  { name: 'Writing Sprint', note: 'Flow state draft' },
  { name: 'Gym & Errands', note: 'Out & moving' },
];

export const BagDrawerModal: React.FC<BagDrawerModalProps> = ({
  isOpen,
  bags,
  activeBagId,
  installedApps,
  environmentSecurity,
  onClose,
  onSelectActiveBag,
  onUpdateBag,
  onToggleBagApp,
  onUpdateBagAppRule,
  onCreateCustomBag,
  onDeleteCustomBag,
  onRefreshInstalledApps,
}) => {
  const { isBespoke, isFluentGlass, isMaterial, isBrutalist } = useInterfaceStyle();
  const isModernFont = isBespoke || isFluentGlass || isMaterial || isBrutalist;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchExpanded, setSearchExpanded] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [showNewBagForm, setShowNewBagForm] = useState(false);
  const [newBagName, setNewBagName] = useState('');
  const [newBagNote, setNewBagNote] = useState('');
  const [configuringApp, setConfiguringApp] = useState<BagApp | null>(null);
  const [expandedAppPkg, setExpandedAppPkg] = useState<string | null>(null);

  const selectedBag = bags.find((b) => b.id === activeBagId) || bags[0];

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return installedApps.filter((a) => {
      // Exclude background system customization utilities (One Hand Operation +, Good Lock, AOD) from manual picker
      // (AI assistants remain visible & fully editable in Bags)
      if (isSystemCustomizationPackage(a.packageName)) {
        return false;
      }
      if (!q) return true;
      return (
        a.appName.toLowerCase().includes(q) ||
        a.packageName.toLowerCase().includes(q)
      );
    });
  }, [installedApps, searchQuery]);

  if (!isOpen || !selectedBag) return null;

  const bagEditingDisabled = Boolean(environmentSecurity?.restrictions?.presetBagEditingDisabled);

  const handleCreateBag = (e: React.FormEvent) => {
    e.preventDefault();
    if (bagEditingDisabled) return;
    const created = onCreateCustomBag(newBagName, newBagNote);
    if (created) {
      setNewBagName('');
      setNewBagNote('');
      setShowNewBagForm(false);
      setEditingName(false);
    }
  };

  const openAppRulePanel = (app: BagApp) => {
    const packedVersion = selectedBag.apps.find((a) => a.packageName === app.packageName);
    setConfiguringApp(packedVersion || app);
  };

  const configuringAppPacked = Boolean(
    configuringApp &&
      selectedBag.apps.some((a) => a.packageName === configuringApp.packageName)
  );

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Occasion Bags and Rules"
        className={`fixed inset-0 z-50 flex items-center justify-center px-4 zn-backdrop-enter ${
          isBrutalist
            ? 'bg-black/70'
            : isMaterial
            ? 'bg-black/50 backdrop-blur-sm'
            : isFluentGlass
            ? 'bg-black/75 backdrop-blur-sm'
            : 'bg-black/95'
        }`}
        style={{
          paddingTop: 'calc(1rem + var(--zero-safe-top))',
          paddingBottom: 'calc(1rem + var(--zero-safe-bottom))',
        }}
      >
        <ObsidianCard
          ambientGlow={!isMaterial && !isBrutalist}
          ambientDrift={!isMaterial && !isBrutalist}
          className={`w-full max-w-md max-h-full zn-modal-enter ${isModernFont ? 'font-sans' : 'font-mono'}`}
          headerClassName="p-5 flex-1 min-h-0 flex flex-col space-y-4 overflow-hidden"
          footerClassName="p-4"
          headerContent={
            <>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 shrink-0">
                <div className="flex items-center gap-3">
                  <div
                    className={
                      isBrutalist
                        ? 'w-9 h-9 obsidian-icon-box flex items-center justify-center shrink-0 rounded-[8px]'
                        : isMaterial
                        ? 'w-10 h-10 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] flex items-center justify-center shrink-0'
                        : isFluentGlass
                        ? 'liquid-squircle text-cyan-200'
                        : `w-9 h-9 obsidian-icon-box flex items-center justify-center shrink-0 ${
                            isBespoke ? 'rounded-md text-blue-500' : 'rounded-xl'
                          }`
                    }
                  >
                    <Briefcase
                      size={18}
                      strokeWidth={isBrutalist ? 2.4 : isMaterial ? 2 : 1.75}
                      style={isModernFont ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }}
                    />
                  </div>
                  <div>
                    <h2
                      className={`text-sm uppercase tracking-wider ${
                        isMaterial
                          ? 'font-bold text-[var(--md-sys-color-on-surface)]'
                          : isModernFont
                          ? 'font-semibold text-white'
                          : 'font-black text-white'
                      }`}
                    >
                      Occasion Bags &amp; Rules
                    </h2>
                    <p className={`text-[11px] ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)] font-medium' : 'text-zinc-400'}`}>
                      Phone Calls always ON • Unlimited apps &amp; custom Bags
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className={
                    isMaterial
                      ? 'p-2 rounded-xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors'
                      : isFluentGlass
                      ? 'p-1.5 rounded-xl liquid-pill text-zinc-400 hover:text-white'
                      : isBespoke
                      ? 'p-1.5 rounded-sm bg-neutral-950 border border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white transition-colors duration-75'
                      : 'p-1.5 rounded-xl obsidian-inset-neutral text-zinc-400 hover:text-white'
                  }
                  aria-label="Close"
                >
                  <X size={16} strokeWidth={isMaterial ? 2.2 : 1.75} />
                </button>
              </div>

              {/* Environment Integrity Guard Banner */}
              {bagEditingDisabled && (
                <div
                  className={
                    isBespoke
                      ? 'p-3 rounded-md bg-neutral-950 border border-red-700 text-red-300 text-xs leading-relaxed flex items-start gap-2 shrink-0'
                      : 'p-2.5 rounded-2xl bg-red-950/60 border border-red-500/70 text-red-200 text-[10px] leading-relaxed flex items-start gap-2 shrink-0'
                  }
                >
                  <ShieldAlert size={14} className="text-red-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Bag Editing Disabled:</strong> Root access, test-keys ROM, or debug
                    emulator detected. Bags are locked to prevent bypass tampering.
                  </span>
                </div>
              )}

              {/* Single Smooth Scrollable Modal Body (prevents nested scroll clipping) */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-1">
                {/* Unlimited Occasion Bag Switcher + Create Custom Bag */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    {bags.map((bag, idx) => {
                      const isActive = bag.id === selectedBag.id;
                      const controlledCount = bag.apps.filter(
                        (a) => resolveEffectiveAppRuleConfig(a).mode === 'controlled'
                      ).length;
                      return (
                        <button
                          key={bag.id}
                          type="button"
                          disabled={bagEditingDisabled && !isActive}
                          onClick={() => {
                            if (bagEditingDisabled) return;
                            onSelectActiveBag(bag.id);
                            setEditingName(false);
                          }}
                          className={
                            isMaterial
                              ? `p-3 rounded-2xl text-left transition-colors ${
                                  isActive
                                    ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-primary)] font-bold'
                                    : bagEditingDisabled
                                    ? 'bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] opacity-55 cursor-not-allowed'
                                    : 'bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                                }`
                              : isFluentGlass
                              ? `p-3 rounded-2xl text-left liquid-spring transition-all ${
                                  isActive
                                    ? 'liquid-pill-active font-semibold shadow-[0_0_16px_var(--liquid-accent-soft-glow)] border-[var(--accent-primary)]'
                                    : bagEditingDisabled
                                    ? 'liquid-row text-zinc-500 opacity-50 cursor-not-allowed'
                                    : 'liquid-row text-zinc-200 hover:brightness-110'
                                }`
                              : isBespoke
                              ? `p-3 rounded-md border text-left transition-colors duration-75 ${
                                  isActive
                                    ? 'bg-blue-600 border-blue-500 text-white font-semibold'
                                    : bagEditingDisabled
                                    ? 'bg-neutral-950 border-neutral-900 text-neutral-500 opacity-50 cursor-not-allowed'
                                    : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                                }`
                              : `p-2.5 rounded-2xl text-left transition-all ${
                                  isActive
                                    ? 'obsidian-pill-active font-black shadow-sm'
                                    : bagEditingDisabled
                                    ? 'obsidian-inset-neutral text-zinc-500 opacity-50 cursor-not-allowed'
                                    : 'obsidian-inset-neutral text-zinc-300 hover:border-white/25'
                                }`
                          }
                        >
                          <div className={`flex items-center justify-between text-[10px] font-mono tabular-nums ${
                            isMaterial ? (isActive ? 'text-[var(--md-sys-color-on-primary-container)] opacity-85 font-semibold' : 'text-[var(--md-sys-color-on-surface-variant)] font-semibold') : 'opacity-85'
                          }`}>
                            <span>BAG #{idx + 1}</span>
                            <span>
                              {bag.apps.length} app{bag.apps.length === 1 ? '' : 's'}
                              {controlledCount > 0 ? ` · ${controlledCount}R` : ''}
                            </span>
                          </div>
                          <div
                            className={`text-xs truncate mt-0.5 ${
                              isMaterial
                                ? 'font-bold'
                                : (isBespoke ? 'font-semibold' : 'font-bold')
                            }`}
                          >
                            {bag.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {!bagEditingDisabled && (
                    <div>
                      {showNewBagForm ? (
                        <form
                          onSubmit={handleCreateBag}
                          className={
                            isMaterial
                              ? 'p-3 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] space-y-2.5'
                              : isBespoke
                              ? 'p-3 rounded-md bg-neutral-950 border border-neutral-800 space-y-2.5'
                              : 'p-3 rounded-2xl obsidian-inset space-y-2.5'
                          }
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-mono uppercase tracking-wider mr-1 ${
                                isMaterial
                                  ? 'text-[var(--md-sys-color-on-surface-variant)]'
                                  : 'text-zinc-400'
                              }`}
                            >
                              Quick-start:
                            </span>
                            {QUICK_BAG_TEMPLATES.map((tpl) => {
                              const isSelected = newBagName === tpl.name && newBagNote === tpl.note;
                              return (
                                <button
                                  key={tpl.name}
                                  type="button"
                                  onClick={() => {
                                    haptics.tick(720);
                                    setNewBagName(tpl.name);
                                    setNewBagNote(tpl.note);
                                  }}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors cursor-pointer ${
                                    isMaterial
                                      ? isSelected
                                        ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-primary)]'
                                        : 'bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                                      : isSelected
                                      ? 'bg-white/15 text-white border border-white/30'
                                      : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white hover:border-white/20'
                                  }`}
                                >
                                  {tpl.name}
                                </button>
                              );
                            })}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              maxLength={28}
                              value={newBagName}
                              onChange={(e) => setNewBagName(e.target.value)}
                              placeholder="Bag Name (Out, Sports...)"
                              className={`w-full px-3 py-2 text-xs outline-none ${
                                isMaterial
                                  ? 'bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface)] rounded-xl font-sans'
                                  : isBespoke
                                  ? 'obsidian-input rounded-md font-sans text-white'
                                  : 'obsidian-input rounded-xl font-mono text-white'
                              }`}
                            />
                            <input
                              type="text"
                              maxLength={40}
                              value={newBagNote}
                              onChange={(e) => setNewBagNote(e.target.value)}
                              placeholder="Occasion note (Optional)"
                              className={`w-full px-3 py-2 text-xs outline-none ${
                                isMaterial
                                  ? 'bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface)] rounded-xl font-sans'
                                  : isBespoke
                                  ? 'obsidian-input rounded-md font-sans text-zinc-200'
                                  : 'obsidian-input rounded-xl font-mono text-zinc-200'
                              }`}
                            />
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowNewBagForm(false);
                                setNewBagName('');
                                setNewBagNote('');
                              }}
                              className={
                                isMaterial
                                  ? 'px-3 py-1.5 rounded-xl bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[11px] font-bold uppercase text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors'
                                  : isBespoke
                                  ? 'px-3 py-1.5 rounded-md bg-black border border-neutral-800 hover:border-neutral-600 text-[11px] font-medium uppercase text-neutral-300 transition-colors duration-75'
                                  : 'px-3 py-1.5 rounded-xl obsidian-inset-neutral hover:border-white/25 text-[10px] font-bold uppercase text-zinc-300 hover:text-white transition-all'
                              }
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={!newBagName.trim()}
                              className={
                                isMaterial
                                  ? 'px-3.5 py-1.5 rounded-xl bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] text-[11px] font-bold uppercase tracking-wide disabled:opacity-40'
                                  : isBespoke
                                  ? 'px-3.5 py-1.5 rounded-md bg-blue-600 border border-blue-500 hover:bg-blue-500 text-white text-[11px] font-semibold uppercase tracking-wide disabled:opacity-40 transition-colors duration-75'
                                  : 'px-3.5 py-1.5 rounded-xl obsidian-pill-active text-[10px] font-black uppercase tracking-wider disabled:opacity-40 transition-all'
                              }
                            >
                              Create Bag
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowNewBagForm(true)}
                          className={
                            isMaterial
                              ? 'w-full py-2.5 px-3 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-dashed border-[var(--md-sys-color-outline)] hover:border-[var(--md-sys-color-primary)] text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface)] flex items-center justify-center gap-1.5 transition-colors hover:bg-[var(--md-sys-color-surface-container-high)]'
                              : isBespoke
                              ? 'w-full py-2 px-3 rounded-md bg-neutral-950 border border-neutral-800 hover:border-neutral-600 text-xs font-medium uppercase tracking-wider text-neutral-200 hover:text-white flex items-center justify-center gap-1.5 transition-colors duration-75'
                              : 'w-full py-2 px-3 rounded-2xl obsidian-inset-neutral hover:border-white/25 text-[11px] font-bold uppercase tracking-wider text-zinc-200 hover:text-white flex items-center justify-center gap-1.5 transition-all'
                          }
                        >
                          <Plus
                            size={13}
                            className={isMaterial ? 'text-[var(--md-sys-color-primary)]' : isBespoke ? 'text-blue-400' : undefined}
                            style={isMaterial || isBespoke ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }}
                          />
                          <span>New Custom Bag</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Bag Name Editor */}
                <div
                  className={
                    isMaterial
                      ? 'p-3.5 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl'
                      : isBespoke
                      ? 'p-3.5 bg-neutral-950 border border-neutral-800 rounded-md'
                      : 'p-3 obsidian-inset-neutral rounded-2xl'
                  }
                >
                  {editingName && !bagEditingDisabled ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        maxLength={28}
                        value={selectedBag.name}
                        onChange={(e) =>
                          onUpdateBag(selectedBag.id, (b) => ({ ...b, name: e.target.value }))
                        }
                        placeholder="Bag Name (e.g. Work, Out, Sports)"
                        className={`w-full px-3 py-2 text-xs outline-none ${
                          isMaterial
                            ? 'bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface)] rounded-xl font-bold'
                            : isBespoke
                            ? 'obsidian-input rounded-md text-white'
                            : 'obsidian-input rounded-xl py-1.5 text-white'
                        }`}
                      />
                      <input
                        type="text"
                        maxLength={40}
                        value={selectedBag.occasionLabel}
                        onChange={(e) =>
                          onUpdateBag(selectedBag.id, (b) => ({
                            ...b,
                            occasionLabel: e.target.value,
                          }))
                        }
                        placeholder="Occasion note"
                        className={`w-full px-3 py-2 text-xs outline-none ${
                          isMaterial
                            ? 'bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface-variant)] rounded-xl'
                            : isBespoke
                            ? 'obsidian-input rounded-md text-neutral-200'
                            : 'obsidian-input rounded-xl py-1.5 text-[11px] text-zinc-200'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setEditingName(false)}
                        className={
                          isMaterial
                            ? 'px-3.5 py-1.5 rounded-xl bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] text-xs font-bold'
                            : isBespoke
                            ? 'px-3 py-1.5 rounded-md bg-blue-600 border border-blue-500 text-white text-xs font-semibold transition-colors duration-75'
                            : 'px-3 py-1 rounded-lg obsidian-pill-active text-[11px] font-black'
                        }
                      >
                        Save Label
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div
                          className={`text-xs truncate ${
                            isMaterial
                              ? 'text-[var(--md-sys-color-on-surface)] font-bold'
                              : isBespoke
                              ? 'text-white font-semibold'
                              : 'text-white font-black'
                          }`}
                        >
                          {selectedBag.name}
                        </div>
                        <div className={`text-[11px] truncate ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-neutral-400'}`}>
                          {selectedBag.occasionLabel}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {selectedBag.isCustom && bags.length > 1 && !bagEditingDisabled && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomBag(selectedBag.id)}
                            className={
                              isMaterial
                                ? 'p-1.5 rounded-xl bg-[var(--md-sys-color-error-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-error-container)] hover:opacity-90 transition-colors'
                                : isBespoke
                                ? 'p-1.5 rounded-sm bg-black border border-neutral-800 hover:border-red-500/60 text-red-400 hover:text-red-300 transition-colors duration-75'
                                : 'p-1.5 rounded-xl bg-red-950/35 border border-red-500/45 text-red-400 hover:text-red-300 transition-all'
                            }
                            title="Delete Custom Bag"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={bagEditingDisabled}
                          onClick={() => setEditingName(true)}
                          className={
                            isMaterial
                              ? 'px-2.5 py-1.5 rounded-xl bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] text-[11px] font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed'
                              : isBespoke
                              ? 'px-2.5 py-1.5 rounded-sm bg-black border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white text-[11px] flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-75'
                              : 'px-2.5 py-1.5 rounded-xl obsidian-inset-neutral text-zinc-300 hover:text-white text-[11px] flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed'
                          }
                        >
                          <Edit3 size={12} />
                          <span>Rename</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Normal Calls (Compulsory Always ON) & Normal Texts Toggle */}
                <div className="space-y-2">
                  <div className={`text-[10px] uppercase tracking-wider font-semibold ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-neutral-400'}`}>
                    Essential Communication in &ldquo;{selectedBag.name}&rdquo;
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      style={
                        isMaterial || isBespoke
                          ? undefined
                          : isFluentGlass
                          ? {
                              backgroundColor: 'rgba(var(--accent-rgb, 0, 240, 255), 0.14)',
                              borderColor: 'var(--accent-border, rgba(0, 240, 255, 0.50))',
                              boxShadow: '0 0 14px var(--liquid-accent-soft-glow, rgba(0, 240, 255, 0.18))',
                            }
                          : {
                              backgroundColor: 'rgba(var(--accent-rgb, 255, 255, 255), 0.12)',
                              borderColor: 'rgba(var(--accent-rgb, 255, 255, 255), 0.55)',
                            }
                      }
                      className={
                        isMaterial
                          ? 'p-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] text-left flex items-center justify-between gap-1.5'
                          : isBespoke
                          ? 'p-3 rounded-md border bg-neutral-950 border-blue-500/60 text-blue-300 text-left flex items-center justify-between gap-1.5'
                          : isFluentGlass
                          ? 'p-3 rounded-2xl border text-white text-left flex items-center justify-between gap-1.5 liquid-spring'
                          : 'p-3 rounded-2xl border text-white text-left flex items-center justify-between gap-1.5'
                      }
                      title="Phone Calls remain compulsory and always accessible even if not in the bag"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Phone
                          size={15}
                          className={isMaterial ? 'shrink-0 text-[var(--md-sys-color-on-primary-container)]' : isBespoke ? 'shrink-0 text-blue-400' : 'shrink-0'}
                          style={isMaterial || isBespoke ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }}
                        />
                        <div className="min-w-0">
                          <div className={`text-xs font-semibold truncate ${isMaterial ? 'font-bold' : ''}`}>Phone Calls</div>
                          <div className={`text-[10px] truncate ${isMaterial ? 'opacity-85 font-medium' : 'opacity-85 text-zinc-300'}`}>
                            Compulsory • ON
                          </div>
                        </div>
                      </div>
                      <Lock
                        size={13}
                        className={isMaterial ? 'shrink-0 opacity-85' : isBespoke ? 'shrink-0 text-blue-400 opacity-90' : 'shrink-0 opacity-90'}
                        style={isMaterial || isBespoke ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={bagEditingDisabled}
                      onClick={() =>
                        onUpdateBag(selectedBag.id, (b) => ({ ...b, allowSms: !b.allowSms }))
                      }
                      style={
                        !isMaterial && !isBespoke && selectedBag.allowSms
                          ? isFluentGlass
                            ? {
                                backgroundColor: 'rgba(var(--accent-rgb, 0, 240, 255), 0.14)',
                                borderColor: 'var(--accent-border, rgba(0, 240, 255, 0.50))',
                                boxShadow: '0 0 14px var(--liquid-accent-soft-glow, rgba(0, 240, 255, 0.18))',
                              }
                            : {
                                backgroundColor: 'rgba(var(--accent-rgb, 255, 255, 255), 0.12)',
                                borderColor: 'rgba(var(--accent-rgb, 255, 255, 255), 0.55)',
                              }
                          : undefined
                      }
                      className={
                        isMaterial
                          ? `p-3 rounded-2xl border text-left transition-colors flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed ${
                              selectedBag.allowSms
                                ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
                                : 'border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)]'
                            }`
                          : isBespoke
                          ? `p-3 rounded-md border text-left transition-colors duration-75 flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed ${
                              selectedBag.allowSms
                                ? 'bg-neutral-950 border-blue-500/60 text-blue-300'
                                : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                            }`
                          : isFluentGlass
                          ? `p-3 rounded-2xl border text-left transition-all flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed liquid-spring ${
                              selectedBag.allowSms
                                ? 'text-white'
                                : 'liquid-row text-zinc-400 hover:brightness-110'
                            }`
                          : `p-3 rounded-2xl border text-left transition-all flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed ${
                              selectedBag.allowSms
                                ? 'text-white'
                                : 'obsidian-inset-neutral text-zinc-400'
                            }`
                      }
                    >
                      <div className="flex items-center gap-2">
                        <MessageSquare
                          size={15}
                          className={isMaterial && selectedBag.allowSms ? 'text-[var(--md-sys-color-on-primary-container)]' : isBespoke && selectedBag.allowSms ? 'text-blue-400' : undefined}
                          style={
                            !isMaterial && !isBespoke && selectedBag.allowSms
                              ? { color: 'var(--accent-hex, #FFFFFF)' }
                              : undefined
                          }
                        />
                        <div>
                          <div className={`text-xs font-semibold ${isMaterial && selectedBag.allowSms ? 'font-bold' : ''}`}>Normal Texts</div>
                          <div className={`text-[10px] ${isMaterial ? 'opacity-80' : 'opacity-80'}`}>
                            {selectedBag.allowSms ? 'Allowed' : 'Blocked'}
                          </div>
                        </div>
                      </div>
                      {selectedBag.allowSms && (
                        <Check
                          size={14}
                          className={isMaterial ? 'text-[var(--md-sys-color-on-primary-container)]' : isBespoke ? 'text-blue-400' : undefined}
                          style={isMaterial || isBespoke ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }}
                        />
                      )}
                    </button>
                  </div>
                </div>

                {/* Packed Bag Apps & Custom Quotas / Friction Rules */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold gap-2">
                    <span className={isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-neutral-400'}>
                      Configured Bag Apps (
                      <span className="font-mono tabular-nums font-bold">{selectedBag.apps.length}</span>)
                    </span>
                    <span
                      className="font-mono truncate"
                      style={{ color: isMaterial ? 'var(--md-sys-color-primary)' : isBespoke ? '#60A5FA' : 'var(--accent-hex, #FFFFFF)' }}
                    >
                      Tap to configure
                    </span>
                  </div>

                  {selectedBag.apps.length === 0 ? (
                    <div
                      className={
                        isMaterial
                          ? 'p-4 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-xs text-[var(--md-sys-color-on-surface-variant)] text-center leading-relaxed'
                          : isBespoke
                          ? 'p-3.5 rounded-md bg-neutral-950 border border-neutral-800 text-xs text-neutral-400 text-center leading-relaxed'
                          : 'p-3.5 rounded-2xl obsidian-inset-neutral text-xs text-zinc-400 text-center leading-relaxed'
                      }
                    >
                      Monk Mode: 0 apps in {selectedBag.name}. Select any installed app below to set
                      Quotas, Friction, or Short-Video rules.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedBag.apps.map((app) => {
                        const effRule = resolveEffectiveAppRuleConfig(app);
                        const modeBadge =
                          effRule.mode === 'hard_block'
                            ? 'HARD BLOCK'
                            : effRule.mode === 'controlled'
                            ? 'CONTROLLED'
                            : 'UNRESTRICTED';
                        return (
                          <div
                            key={app.packageName}
                            className={
                              isMaterial
                                ? 'p-3 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] flex items-center justify-between gap-2.5 transition-colors hover:bg-[var(--md-sys-color-surface-container-high)]'
                                : isBespoke
                                ? 'p-2.5 rounded-md bg-neutral-950 border border-neutral-800 hover:border-neutral-700 flex items-center justify-between gap-2 transition-colors duration-75'
                                : isFluentGlass
                                ? 'p-2.5 rounded-2xl liquid-row flex items-center justify-between gap-2 transition-all hover:brightness-110'
                                : 'p-2.5 rounded-2xl obsidian-inset flex items-center justify-between gap-2 transition-all'
                            }
                          >
                            <button
                              type="button"
                              onClick={() => openAppRulePanel(app)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <div className="flex items-center gap-2">
                                <span className={`text-xs truncate ${isMaterial ? 'text-[var(--md-sys-color-on-surface)] font-bold' : 'text-white font-semibold'}`}>
                                  {app.appName}
                                </span>
                                {effRule.mode === 'hard_block' ? (
                                  <span
                                    className={
                                      isMaterial
                                        ? 'px-2 py-0.5 rounded-full bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] text-[10px] font-bold uppercase shrink-0'
                                        : isBespoke
                                        ? 'px-1.5 py-0.5 rounded-sm bg-red-950/60 border border-red-500/50 text-red-300 text-[10px] font-mono font-semibold uppercase shrink-0'
                                        : 'px-2 py-0.5 rounded-lg bg-red-950/55 border border-red-500/50 text-red-300 text-[10px] font-black uppercase shrink-0'
                                    }
                                  >
                                    {modeBadge}
                                  </span>
                                ) : effRule.mode === 'controlled' ? (
                                  <span
                                    className={
                                      isMaterial
                                        ? 'px-2 py-0.5 rounded-full bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)] text-[10px] font-bold uppercase shrink-0'
                                        : isFluentGlass
                                        ? 'px-2 py-0.5 rounded-lg bg-cyan-400/20 border border-cyan-300/35 text-cyan-100 text-[10px] font-mono font-semibold uppercase shrink-0'
                                        : isBespoke
                                        ? 'px-1.5 py-0.5 rounded-sm bg-blue-600 border border-blue-500 text-white text-[10px] font-mono font-semibold uppercase shrink-0'
                                        : 'px-2 py-0.5 rounded-lg obsidian-pill-active text-[10px] font-black uppercase shrink-0'
                                    }
                                  >
                                    {modeBadge}
                                  </span>
                                ) : (
                                  <span
                                    style={
                                      isMaterial || isBespoke
                                        ? undefined
                                        : {
                                            backgroundColor:
                                              'rgba(var(--accent-rgb, 255, 255, 255), 0.14)',
                                            borderColor:
                                              'rgba(var(--accent-rgb, 255, 255, 255), 0.42)',
                                            color: 'var(--accent-hex, #FFFFFF)',
                                          }
                                    }
                                    className={
                                      isMaterial
                                        ? 'px-2 py-0.5 rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] text-[10px] font-bold uppercase shrink-0'
                                        : isBespoke
                                        ? 'px-1.5 py-0.5 rounded-sm bg-black border border-blue-500/45 text-blue-300 text-[10px] font-mono font-semibold uppercase shrink-0'
                                        : 'px-2 py-0.5 rounded-lg border text-[10px] font-bold uppercase shrink-0'
                                    }
                                  >
                                    {modeBadge}
                                  </span>
                                )}
                              </div>
                              <div className={`text-[10px] font-mono truncate mt-0.5 ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-zinc-400'}`}>
                                {formatRuleSummary(effRule)}
                              </div>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => openAppRulePanel(app)}
                                className={
                                  isMaterial
                                    ? 'p-2 rounded-xl bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors'
                                    : isBespoke
                                    ? 'p-1.5 rounded-sm bg-black border border-neutral-800 hover:border-neutral-600 text-neutral-300 hover:text-white transition-colors duration-75'
                                    : isFluentGlass
                                    ? 'p-1.5 rounded-xl liquid-pill text-zinc-300 hover:text-white transition-all'
                                    : 'p-1.5 rounded-xl obsidian-inset-neutral hover:border-white/25 transition-all'
                                }
                                title="Configure App Quotas & Friction"
                              >
                                <SlidersHorizontal
                                  size={13}
                                  className={isMaterial ? 'text-[var(--md-sys-color-on-surface)]' : isBespoke ? 'text-blue-400' : undefined}
                                  style={
                                    isMaterial || isBespoke ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }
                                  }
                                />
                              </button>
                              <button
                                type="button"
                                disabled={bagEditingDisabled}
                                onClick={() => onToggleBagApp(selectedBag.id, app)}
                                className={
                                  isMaterial
                                    ? 'p-2 rounded-xl bg-[var(--md-sys-color-error-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-error-container)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
                                    : isBespoke
                                    ? 'p-1.5 rounded-sm bg-black border border-neutral-800 hover:border-red-500/60 text-red-400 hover:text-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-75'
                                    : isFluentGlass
                                    ? 'p-1.5 rounded-xl bg-red-950/40 border border-red-500/50 text-red-300 hover:text-red-200 hover:bg-red-900/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all'
                                    : 'p-1.5 rounded-xl bg-red-950/35 border border-red-500/40 text-red-400 hover:text-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all'
                                }
                                title="Remove from Bag"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Search & Select Installed Apps */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <JitterSearchReveal
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search installed apps to configure..."
                        expanded={searchExpanded}
                        onExpandedChange={setSearchExpanded}
                        className="w-full"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={onRefreshInstalledApps}
                      className={
                        isMaterial
                          ? 'p-2.5 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-transform active:scale-95'
                          : isBespoke
                          ? 'p-2 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-md text-neutral-400 hover:text-white transition-all duration-75 active:scale-95'
                          : 'p-2 obsidian-inset-neutral hover:border-white/25 rounded-xl text-zinc-400 hover:text-white transition-transform active:scale-95'
                      }
                      title="Refresh Installed Apps"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {filteredApps.map((app) => {
                      const packedEntry = selectedBag.apps.find(
                        (a) => a.packageName === app.packageName
                      );
                      const isPacked = Boolean(packedEntry);
                      const rule = packedEntry
                        ? resolveEffectiveAppRuleConfig(packedEntry)
                        : null;
                      return (
                        <div
                          key={app.packageName}
                          className={
                            isMaterial
                              ? `w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border transition-colors ${
                                  isPacked
                                    ? 'bg-[var(--md-sys-color-primary-container)] border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary-container)]'
                                    : 'bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                                }`
                              : isBespoke
                              ? `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md border transition-colors duration-75 ${
                                  isPacked
                                    ? 'bg-neutral-950 border-blue-500/60'
                                    : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                                }`
                              : isFluentGlass
                              ? `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl transition-all ${
                                  isPacked
                                    ? 'liquid-inset border-[var(--accent-primary)]/50 shadow-[0_0_12px_var(--liquid-accent-soft-glow)]'
                                    : 'liquid-row hover:brightness-110'
                                }`
                              : `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl transition-all ${
                                  isPacked ? 'obsidian-inset' : 'obsidian-inset-neutral'
                                }`
                          }
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAppPkg((prev) =>
                                prev === app.packageName ? null : app.packageName
                              )
                            }
                            className="flex-1 min-w-0 text-left"
                          >
                            <div className="flex items-center gap-2">
                              <span className={`text-xs truncate ${isMaterial ? 'font-bold text-[var(--md-sys-color-on-surface)]' : 'text-white font-semibold'}`}>
                                {app.appName}
                              </span>
                              {rule && (
                                <span
                                  className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md shrink-0 ${
                                    isMaterial
                                      ? 'bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface-variant)]'
                                      : 'bg-white/10 text-zinc-300'
                                  }`}
                                >
                                  {rule.mode === 'hard_block' ? 'BLOCKED' : rule.mode === 'controlled' ? 'RULES' : 'OPEN'}
                                </span>
                              )}
                            </div>
                            {expandedAppPkg === app.packageName && (
                              <div className={`text-[10px] font-mono break-all mt-1 leading-relaxed ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-zinc-400'}`}>
                                {rule ? `${formatRuleSummary(rule)} · ${app.packageName}` : app.packageName}
                              </div>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => openAppRulePanel(app)}
                            className={
                              isMaterial
                                ? `px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase shrink-0 transition-transform active:scale-95 ${
                                    isPacked
                                      ? 'bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                                      : 'bg-[var(--md-sys-color-surface-container-low)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                                  }`
                                : isBespoke
                                ? `px-2.5 py-1 rounded-sm border text-[10px] font-semibold uppercase shrink-0 transition-all duration-75 active:scale-95 ${
                                    isPacked
                                      ? 'bg-blue-600 border-blue-500 text-white'
                                      : 'bg-black border-neutral-800 hover:border-neutral-600 text-neutral-200'
                                  }`
                                : isFluentGlass
                                ? `px-2.5 py-1 rounded-lg text-[10px] uppercase shrink-0 transition-all liquid-spring active:scale-95 ${
                                    isPacked
                                      ? 'liquid-pill-active font-semibold shadow-[0_0_10px_var(--liquid-accent-soft-glow)]'
                                      : 'liquid-pill text-zinc-300 hover:text-white font-medium'
                                  }`
                                : `px-2.5 py-1 rounded-lg text-[10px] uppercase shrink-0 transition-all active:scale-95 ${
                                    isPacked
                                      ? 'obsidian-pill-active font-black'
                                      : 'obsidian-inset-neutral hover:border-white/25 text-zinc-200 hover:text-white font-bold'
                                  }`
                            }
                          >
                            {isPacked ? 'Edit Rule' : 'Configure'}
                          </button>

                          <button
                            type="button"
                            disabled={bagEditingDisabled}
                            onClick={() => onToggleBagApp(selectedBag.id, app)}
                            className={
                              isMaterial
                                ? `p-2 rounded-xl border disabled:opacity-40 shrink-0 transition-colors ${
                                    isPacked
                                      ? 'bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                                      : 'bg-[var(--md-sys-color-surface-container-low)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                                  }`
                                : isBespoke
                                ? `p-1.5 rounded-sm border disabled:opacity-40 shrink-0 transition-colors duration-75 ${
                                    isPacked
                                      ? 'bg-black border-blue-500/60 text-blue-400'
                                      : 'bg-black border-neutral-800 hover:border-neutral-600 text-neutral-300 hover:text-white'
                                  }`
                                : isFluentGlass
                                ? `p-1.5 rounded-xl disabled:opacity-40 shrink-0 transition-all ${
                                    isPacked
                                      ? 'liquid-pill-active'
                                      : 'liquid-pill text-zinc-300 hover:text-white'
                                  }`
                                : `p-1.5 rounded-xl disabled:opacity-40 shrink-0 transition-all ${
                                    isPacked
                                      ? 'obsidian-inset'
                                      : 'obsidian-inset-neutral hover:border-white/25 text-zinc-300 hover:text-white'
                                  }`
                            }
                            title={isPacked ? 'Quick Remove from Bag' : 'Quick Pack Unrestricted'}
                          >
                            {isPacked ? (
                              <Check
                                size={14}
                                className={isMaterial ? 'text-[var(--md-sys-color-on-primary)]' : isBespoke ? 'text-blue-400' : undefined}
                                style={
                                  isMaterial || isBespoke ? undefined : { color: 'var(--accent-hex, #FFFFFF)' }
                                }
                              />
                            ) : (
                              <Plus size={14} />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          }
          footerContent={
            <button
              type="button"
              onClick={onClose}
              className={
                isMaterial
                  ? `w-full py-3.5 rounded-full font-bold text-xs uppercase tracking-wider transition-transform active:scale-[0.99] ${
                      bagEditingDisabled
                        ? 'bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)]'
                        : 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                    }`
                  : isBespoke
                  ? `w-full py-3 rounded-md border font-semibold text-xs uppercase tracking-wider transition-colors duration-75 ${
                      bagEditingDisabled
                        ? 'bg-neutral-950 border-neutral-800 text-neutral-200'
                        : 'bg-blue-600 border-blue-500 hover:bg-blue-500 text-white'
                    }`
                  : isFluentGlass
                  ? `w-full py-3 rounded-2xl font-semibold text-xs uppercase tracking-wider transition-all ${
                      bagEditingDisabled
                        ? 'liquid-pill text-white/50'
                        : 'liquid-pill-active active:scale-[0.99]'
                    }`
                  : `w-full py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all ${
                      bagEditingDisabled
                        ? 'obsidian-inset-neutral text-zinc-200'
                        : 'obsidian-pill-active active:scale-[0.99]'
                    }`
              }
            >
              {bagEditingDisabled
                ? `Close "${selectedBag.name}" (Read-Only)`
                : `Use "${selectedBag.name}" (${selectedBag.apps.length} App${
                    selectedBag.apps.length === 1 ? '' : 's'
                  })`}
            </button>
          }
        />
      </div>

      <BagAppConfigModal
        isOpen={Boolean(configuringApp)}
        bagName={selectedBag.name}
        app={configuringApp}
        isPackedInBag={configuringAppPacked}
        readOnly={bagEditingDisabled}
        onClose={() => setConfiguringApp(null)}
        onSaveRule={(app, nextRule) => {
          onUpdateBagAppRule(selectedBag.id, app, nextRule);
          setConfiguringApp(null);
        }}
        onRemoveFromBag={(app) => {
          onToggleBagApp(selectedBag.id, app);
          setConfiguringApp(null);
        }}
      />
    </>
  );
};

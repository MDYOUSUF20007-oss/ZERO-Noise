import React, { useRef, useState } from 'react';
import { Type, Upload, Trash2, CheckCircle2, Plus, RotateCcw } from '../icons';
import { haptics } from '../utils/haptics';
import {
  BUILTIN_FONTS,
  loadCustomFonts,
  saveCustomFonts,
  getActiveCustomFontId,
  setActiveCustomFontId,
  type CustomFontEntry,
} from '../utils/customFonts';

interface CustomFontsCardProps {
  isBrutalist?: boolean;
  isMaterial?: boolean;
}

export const CustomFontsCard: React.FC<CustomFontsCardProps> = ({
  isBrutalist = false,
  isMaterial = false,
}) => {
  const [fonts, setFonts] = useState<CustomFontEntry[]>(() => loadCustomFonts());
  const [activeId, setActiveId] = useState<string | null>(() => getActiveCustomFontId());
  const [systemFontInput, setSystemFontInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('zero_font_size_px_v1'));
      if (!Number.isNaN(saved) && saved >= 20 && saved <= 36) return saved;
    } catch {
      // ignore
    }
    return 24;
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFontSizeChange = (nextSize: number) => {
    const clamped = Math.min(36, Math.max(20, nextSize));
    setFontSize(clamped);
    document.documentElement.style.setProperty('--zero-font-scale', String(clamped / 20));
    try {
      localStorage.setItem('zero_font_size_px_v1', String(clamped));
    } catch {
      // ignore
    }
  };

  const handleSelectFont = (id: string | null) => {
    haptics.tick(800);
    setActiveId(id);
    setActiveCustomFontId(id);
    setErrorMsg(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    const cleanName = file.name.replace(/\.(ttf|otf|woff2?|eot)$/i, '').trim() || 'Custom Font';

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setErrorMsg('Could not read font file.');
        return;
      }

      const newEntry: CustomFontEntry = {
        id: `font_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        source: 'uploaded',
        dataUrl,
        createdAt: Date.now(),
      };

      const nextFonts = [...fonts, newEntry];
      if (!saveCustomFonts(nextFonts)) {
        setErrorMsg('Storage limit reached. Remove an old custom font or use a smaller .woff2/.ttf file.');
        return;
      }

      setFonts(nextFonts);
      handleSelectFont(newEntry.id);
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read the selected font file.');
    };
    reader.readAsDataURL(file);
  };

  const handleAddSystemFont = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = systemFontInput.trim();
    if (!trimmed) return;

    setErrorMsg(null);
    const existing = fonts.find(
      (f) => f.source === 'system' && f.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      handleSelectFont(existing.id);
      setSystemFontInput('');
      return;
    }

    const newEntry: CustomFontEntry = {
      id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed,
      source: 'system',
      createdAt: Date.now(),
    };

    const nextFonts = [...fonts, newEntry];
    if (!saveCustomFonts(nextFonts)) {
      setErrorMsg('Could not save font to local storage.');
      return;
    }

    setFonts(nextFonts);
    setSystemFontInput('');
    handleSelectFont(newEntry.id);
  };

  const handleDeleteFont = (id: string) => {
    haptics.tick(600);
    const nextFonts = fonts.filter((f) => f.id !== id);
    saveCustomFonts(nextFonts);
    setFonts(nextFonts);
    if (activeId === id) {
      handleSelectFont(null);
    }
  };

  return (
    <div className="theme-card p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={
              isBrutalist
                ? 'w-8 h-8 rounded-[8px] bg-[var(--nb-pop)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] flex items-center justify-center shrink-0'
                : 'w-8 h-8 rounded-xl theme-bg-secondary flex items-center justify-center shrink-0 border theme-border'
            }
          >
            <Type
              size={15}
              strokeWidth={isBrutalist ? 2.4 : 1.75}
              className={isBrutalist ? 'text-[var(--nb-pop-ink)]' : 'theme-text-accent'}
            />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs theme-text-primary font-semibold uppercase tracking-wider">
              Custom Fonts
            </h2>
            <p className="text-[11px] theme-text-muted">
              Import any local font file or use a font installed on your device
            </p>
          </div>
        </div>
        <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full theme-pill-active border shrink-0">
          Personal Use
        </span>
      </div>

      {/* Font Size Slider */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs">
          <span className="theme-text-secondary font-medium">Font Size</span>
          <div className="flex items-center gap-2">
            {fontSize !== 24 && (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(600);
                  handleFontSizeChange(24);
                }}
                className="text-[10px] theme-text-accent underline cursor-pointer"
              >
                Reset
              </button>
            )}
            <span className="theme-text-primary font-semibold tabular-nums">{fontSize}px</span>
          </div>
        </div>
        <input
          type="range"
          min={20}
          max={36}
          step={1}
          value={fontSize}
          onChange={(e) => handleFontSizeChange(Number(e.target.value))}
          aria-label="Font size in pixels"
          className="w-full accent-[var(--accent-primary,#10b981)] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] theme-text-muted">
          <span>20px</span>
          <span>24px (Default)</span>
          <span>36px</span>
        </div>
      </div>

      {/* Default + Saved Fonts List */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleSelectFont(null)}
          className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
            activeId === null
              ? isBrutalist
                ? 'border-2 border-[var(--nb-border-color)] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                : isMaterial
                ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold'
                : 'theme-pill-active font-semibold'
              : 'theme-border theme-bg-secondary/40 theme-text-secondary hover:theme-bg-secondary/70'
          }`}
        >
          <RotateCcw size={12} />
          <span>Default (Plus Jakarta Sans)</span>
          {activeId === null && <CheckCircle2 size={13} />}
        </button>

        {BUILTIN_FONTS.map((builtIn) => {
          const isSelected = activeId === builtIn.id;
          return (
            <button
              key={builtIn.id}
              type="button"
              onClick={() => handleSelectFont(builtIn.id)}
              className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                isSelected
                  ? isBrutalist
                    ? 'border-2 border-[var(--nb-border-color)] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                    : isMaterial
                    ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold'
                    : 'theme-pill-active font-semibold'
                  : 'theme-border theme-bg-secondary/40 theme-text-secondary hover:theme-bg-secondary/70'
              }`}
            >
              <span>{builtIn.name}</span>
              {isSelected && <CheckCircle2 size={13} />}
            </button>
          );
        })}

        {fonts.map((font) => {
          const isSelected = activeId === font.id;
          return (
            <div
              key={font.id}
              className={`flex items-center rounded-xl border transition-all overflow-hidden ${
                isSelected
                  ? isBrutalist
                    ? 'border-2 border-[var(--nb-border-color)] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                    : isMaterial
                    ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold'
                    : 'theme-pill-active font-semibold'
                  : 'theme-border theme-bg-secondary/40 theme-text-secondary'
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelectFont(font.id)}
                className="px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{font.name}</span>
                <span className="text-[10px] opacity-65 uppercase">
                  {font.source === 'uploaded' ? 'File' : 'System'}
                </span>
                {isSelected && <CheckCircle2 size={13} />}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteFont(font.id)}
                aria-label={`Remove ${font.name}`}
                className="px-2 py-2 opacity-60 hover:opacity-100 hover:text-rose-400 transition-opacity cursor-pointer"
              >
                <Trash2 size={12} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Import Font File + System Font Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => {
            haptics.tick(700);
            fileInputRef.current?.click();
          }}
          className="px-3.5 py-2.5 rounded-xl border theme-border theme-bg-secondary/50 hover:theme-bg-secondary text-xs font-medium theme-text-primary flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Upload size={14} />
          <span>Import Font File (.ttf, .otf, .woff2)</span>
        </button>

        <form onSubmit={handleAddSystemFont} className="flex items-center gap-1.5">
          <input
            type="text"
            value={systemFontInput}
            onChange={(e) => setSystemFontInput(e.target.value)}
            placeholder="Or type device font (e.g. Inter, Georgia)"
            className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border theme-border theme-bg-secondary/40 text-xs theme-text-primary placeholder:theme-text-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={!systemFontInput.trim()}
            className="px-3 py-2.5 rounded-xl border theme-border theme-pill-active text-xs font-semibold flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Plus size={14} />
            <span>Use</span>
          </button>
        </form>
      </div>

      {errorMsg && (
        <p className="text-[11px] text-rose-400 font-medium">{errorMsg}</p>
      )}

      {/* Live Preview */}
      <div className="p-3 rounded-xl border theme-border theme-bg-secondary/30 space-y-1">
        <div className="text-[10px] uppercase tracking-wider theme-text-muted">
          Live Typography Preview
        </div>
        <div className="text-sm font-semibold theme-text-primary">
          The quick brown fox jumps over the lazy dog — 0123456789
        </div>
      </div>
    </div>
  );
};

import { Check, Copy, Palette, RotateCcw, Sparkles, Wand2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { COLOR_PRESETS, deriveThemeTokens, exportThemeCss, VibranceLevel } from './colors';
import { useTheme } from './theme';

export function ThemeStudioButton() {
  const { palette, setStudioOpen } = useTheme();
  const { i18n } = useTranslation();
  const km = i18n.language === 'km';
  return (
    <button
      type="button"
      onClick={() => setStudioOpen(true)}
      className="group inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-glow"
      aria-label={km ? 'ប្តូរពណ៌គេហទំព័រ' : 'Customize website colors'}
      title={km ? 'ប្តូរពណ៌គេហទំព័រ' : 'Customize website colors'}
    >
      <span
        className="h-3.5 w-3.5 rounded-full border border-line shadow-sm transition-transform group-hover:scale-110"
        style={{ background: `linear-gradient(135deg, ${palette.primary} 50%, rgb(var(--accent)) 50%)` }}
      />
      <Palette size={14} className="text-brand" />
      <span className="hidden xl:inline">{km ? 'ពណ៌' : 'Colors'}</span>
    </button>
  );
}

export function ThemeStudio() {
  const {
    palette,
    mode,
    studioOpen,
    setStudioOpen,
    setPrimary,
    setAccent,
    setAutoAccent,
    setVibrance,
    applyPreset,
    resetPalette,
  } = useTheme();
  const { i18n } = useTranslation();
  const km = i18n.language === 'km';
  const [copied, setCopied] = useState(false);

  const isDark =
    mode === 'dark' || (mode === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const derived = useMemo(() => deriveThemeTokens(palette, isDark), [palette, isDark]);

  useEffect(() => {
    if (!studioOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStudioOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [studioOpen, setStudioOpen]);

  if (!studioOpen) return null;

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(exportThemeCss(palette));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const swatchItems = [
    { label: 'Brand', hex: derived.preview.brand },
    { label: 'Strong', hex: derived.preview.brandStrong },
    { label: 'Soft', hex: derived.preview.brandSoft },
    { label: 'Accent', hex: derived.preview.accent },
    { label: 'Hero', hex: derived.preview.heroFrom },
    { label: 'Canvas', hex: derived.preview.bg },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Color Studio">
      <div
        className="fixed inset-0 bg-overlay/50 backdrop-blur-sm animate-fade-in"
        onClick={() => setStudioOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-line bg-surface shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div
          className="relative overflow-hidden px-5 py-5 text-on-hero"
          style={{
            background: `linear-gradient(125deg, rgb(var(--hero-from)), rgb(var(--hero-via)) 55%, rgb(var(--hero-to)))`,
          }}
        >
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand-glow/30 blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-on-hero/20 bg-on-hero/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
                <Sparkles size={11} />
                {km ? 'គ្រប់គ្រងពណ៌រួម' : 'Global Color Studio'}
              </div>
              <h2 className="mt-2 text-lg font-extrabold tracking-tight">
                {km ? 'ប្តូរពណ៌តែមួយ ប្រែប្រួលទាំងមូល' : 'One Color, Whole Website'}
              </h2>
              <p className="mt-0.5 text-xs text-on-hero-muted">
                {km
                  ? 'ជ្រើសពណ៌មេមួយ ពណ៌ទាំងអស់នឹងប្តូរដោយស្វ័យប្រវត្តិ។'
                  : 'Pick one primary color — surfaces, hero, glows, accents & ink auto-sync.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudioOpen(false)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-on-hero/20 bg-on-hero/10 text-on-hero transition-colors hover:bg-on-hero/20"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Master primary color */}
          <section className="space-y-2.5">
            <label className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted">
              <span>{km ? 'ពណ៌មេ (Master Primary)' : 'Master Primary Color'}</span>
              <span className="font-mono text-ink">{palette.primary}</span>
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5">
              <input
                type="color"
                value={palette.primary}
                onChange={e => setPrimary(e.target.value)}
                className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent p-0.5"
                aria-label="Primary brand color"
              />
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={palette.primary}
                  onChange={e => setPrimary(e.target.value)}
                  className="w-full rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-xs font-semibold text-ink"
                  aria-label="Primary hex code"
                />
                <p className="mt-1 text-[11px] text-muted">
                  {km ? 'ប្តូរទាំងអស់: ប៊ូតុង ផ្ទាំង Hero ពន្លឺ និងស៊ុម។' : 'Updates buttons, hero, glows, tints & borders.'}
                </p>
              </div>
            </div>
          </section>

          {/* Accent color with Auto-harmonize */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                {km ? 'ពណ៌ជំនួយ (Accent)' : 'Accent Highlight'}
              </span>
              <button
                type="button"
                onClick={() => setAutoAccent(!palette.autoAccent)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  palette.autoAccent
                    ? 'bg-brand text-brand-ink shadow-glow'
                    : 'border border-line bg-surface-2 text-muted hover:text-ink'
                }`}
              >
                <Wand2 size={11} />
                {km ? 'ស្វ័យប្រវត្តិ' : 'Auto-sync'}
              </button>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5">
              <input
                type="color"
                value={derived.resolvedAccent}
                onChange={e => setAccent(e.target.value)}
                className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent p-0.5"
                aria-label="Accent color"
              />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-xs font-semibold text-ink">{derived.resolvedAccent}</div>
                <p className="text-[11px] text-muted">
                  {palette.autoAccent
                    ? (km ? 'គណនាដោយស្វ័យប្រវត្តិពីពណ៌មេ' : 'Auto-derived from primary color')
                    : (km ? 'តម្លៃ ផ្លាកលេចធ្លោ និងប៊ូតុងទិញ' : 'Prices, camera flashes & CTA badges')}
                </p>
              </div>
            </div>
          </section>

          {/* Sharpness / Vibrance */}
          <section className="space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-muted">
              {km ? 'កម្រិតភាពមុតពណ៌' : 'Color Sharpness'}
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-surface-2 p-1">
              {(['calm', 'sharp', 'vivid'] as VibranceLevel[]).map(v => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVibrance(v)}
                  className={`rounded-lg py-2 text-xs font-bold capitalize transition-all ${
                    palette.vibrance === v
                      ? 'bg-brand text-brand-ink shadow-glow'
                      : 'text-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </section>

          {/* Curated Presets */}
          <section className="space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-muted">
              {km ? 'ឈុតពណ៌ជ្រើសរើស' : 'One-Click Presets'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_PRESETS.map(p => {
                const active = palette.presetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`group flex flex-col gap-2 rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5 ${
                      active
                        ? 'border-brand bg-brand-soft shadow-glow'
                        : 'border-line bg-surface hover:border-brand/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-5 flex-1 rounded-md shadow-sm"
                        style={{ background: `linear-gradient(110deg, ${p.primary} 0%, ${p.primary} 62%, ${p.accent} 100%)` }}
                      />
                      {active && <Check size={14} className="shrink-0 text-brand" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-ink">{km ? p.nameKm : p.name}</div>
                      <div className="line-clamp-1 text-[10px] text-muted">{p.primary}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Auto-derived palette preview */}
          <section className="space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-muted">
              {km ? 'ពណ៌ដែលបង្កើតស្វ័យប្រវត្តិ' : 'Live Linked Palette'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {swatchItems.map(s => (
                <div key={s.label} className="rounded-lg border border-line bg-surface-2 p-1.5">
                  <div className="h-7 rounded-md border border-line/60" style={{ backgroundColor: s.hex }} />
                  <div className="mt-1 text-[10px] font-bold text-ink">{s.label}</div>
                  <div className="font-mono text-[9px] text-muted">{s.hex}</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-muted">
              {km ? 'កែនៅក្នុងកូដ: ' : 'Code source: '}
              <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[10px] text-brand">
                src/shared/theme/colors.ts
              </code>
            </p>
          </section>
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-2 border-t border-line bg-surface-2/60 p-4">
          <button type="button" onClick={copyCss} className="btn-primary flex-1 text-xs">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? (km ? 'បានចម្លង CSS' : 'CSS Copied!') : (km ? 'ចម្លង CSS' : 'Copy CSS')}</span>
          </button>
          <button
            type="button"
            onClick={resetPalette}
            className="btn-ghost text-xs"
            title={km ? 'កំណត់ដើមវិញ' : 'Reset default'}
          >
            <RotateCcw size={14} />
            <span>{km ? 'ដើម' : 'Reset'}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

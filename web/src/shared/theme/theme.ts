import { create } from 'zustand';
import {
  applyPaletteToDocument,
  COLOR_PRESETS,
  MASTER_BRAND_COLOR,
  normalizeHex,
  PaletteConfig,
  VibranceLevel,
} from './colors';

export type ThemeMode = 'light' | 'dark' | 'system';

const MODE_KEY = 'drc.theme';
const PALETTE_KEY = 'drc.palette';
const media = window.matchMedia('(prefers-color-scheme: dark)');

function loadPalette(): PaletteConfig {
  try {
    const raw = localStorage.getItem(PALETTE_KEY);
    if (!raw) return MASTER_BRAND_COLOR;
    const parsed = JSON.parse(raw) as Partial<PaletteConfig>;
    return {
      presetId: parsed.presetId ?? 'custom',
      primary: normalizeHex(parsed.primary ?? MASTER_BRAND_COLOR.primary),
      accent: normalizeHex(parsed.accent ?? MASTER_BRAND_COLOR.accent),
      autoAccent: typeof parsed.autoAccent === 'boolean' ? parsed.autoAccent : MASTER_BRAND_COLOR.autoAccent,
      vibrance:
        parsed.vibrance === 'calm' || parsed.vibrance === 'sharp' || parsed.vibrance === 'vivid'
          ? parsed.vibrance
          : MASTER_BRAND_COLOR.vibrance,
    };
  } catch {
    return MASTER_BRAND_COLOR;
  }
}

function isDarkMode(mode: ThemeMode): boolean {
  return mode === 'dark' || (mode === 'system' && media.matches);
}

function applyAll(mode: ThemeMode, palette: PaletteConfig) {
  const dark = isDarkMode(mode);
  document.documentElement.classList.toggle('dark', dark);
  applyPaletteToDocument(palette, dark);
}

function savePalette(palette: PaletteConfig) {
  localStorage.setItem(PALETTE_KEY, JSON.stringify(palette));
}

interface ThemeState {
  mode: ThemeMode;
  palette: PaletteConfig;
  studioOpen: boolean;
  setMode: (m: ThemeMode) => void;
  setPrimary: (hex: string) => void;
  setAccent: (hex: string) => void;
  setAutoAccent: (enabled: boolean) => void;
  setVibrance: (v: VibranceLevel) => void;
  applyPreset: (presetId: string) => void;
  resetPalette: () => void;
  setStudioOpen: (open: boolean) => void;
}

const initialMode = (localStorage.getItem(MODE_KEY) as ThemeMode) || 'system';
const initialPalette = loadPalette();

export const useTheme = create<ThemeState>((set, get) => ({
  mode: initialMode,
  palette: initialPalette,
  studioOpen: false,

  setMode: mode => {
    localStorage.setItem(MODE_KEY, mode);
    applyAll(mode, get().palette);
    set({ mode });
  },

  setPrimary: hex => {
    const next: PaletteConfig = { ...get().palette, presetId: 'custom', primary: normalizeHex(hex, get().palette.primary) };
    savePalette(next);
    applyAll(get().mode, next);
    set({ palette: next });
  },

  setAccent: hex => {
    const next: PaletteConfig = {
      ...get().palette,
      presetId: 'custom',
      autoAccent: false,
      accent: normalizeHex(hex, get().palette.accent),
    };
    savePalette(next);
    applyAll(get().mode, next);
    set({ palette: next });
  },

  setAutoAccent: autoAccent => {
    const next: PaletteConfig = { ...get().palette, presetId: 'custom', autoAccent };
    savePalette(next);
    applyAll(get().mode, next);
    set({ palette: next });
  },

  setVibrance: vibrance => {
    const next: PaletteConfig = { ...get().palette, vibrance };
    savePalette(next);
    applyAll(get().mode, next);
    set({ palette: next });
  },

  applyPreset: presetId => {
    const preset = COLOR_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    const next: PaletteConfig = {
      presetId: preset.id,
      primary: preset.primary,
      accent: preset.accent,
      autoAccent: false,
      vibrance: preset.vibrance,
    };
    savePalette(next);
    applyAll(get().mode, next);
    set({ palette: next });
  },

  resetPalette: () => {
    localStorage.removeItem(PALETTE_KEY);
    applyAll(get().mode, MASTER_BRAND_COLOR);
    set({ palette: MASTER_BRAND_COLOR });
  },

  setStudioOpen: studioOpen => set({ studioOpen }),
}));

applyAll(initialMode, initialPalette);
media.addEventListener('change', () => {
  const s = useTheme.getState();
  if (s.mode === 'system') applyAll('system', s.palette);
});

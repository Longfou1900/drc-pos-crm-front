/**
 * ============================================================================
 *  DRC Technology — Single-Source-of-Truth Color Engine
 * ============================================================================
 *  Change ONE hex color in `MASTER_BRAND_COLOR` below and every related token
 *  (brand shades, tinted backgrounds, surfaces, borders, text ink, hero
 *  gradient, glows, semantic accents, and dark mode) automatically updates
 *  across the ENTIRE website.
 *
 *  Users/admins can also preview and customize colors live using the built-in
 *  Color Studio button in the header (persisted in localStorage).
 */

export type VibranceLevel = 'calm' | 'sharp' | 'vivid';

export interface PaletteConfig {
  presetId: string;
  /** Master primary color (hex). Changing this updates all related colors. */
  primary: string;
  /** Secondary highlight/CTA color (hex). Used when `autoAccent` is false. */
  accent: string;
  /** When true, `accent` is automatically harmonized from `primary`. */
  autoAccent: boolean;
  /** Controls how crisp/saturated surfaces and gradients feel. */
  vibrance: VibranceLevel;
}

export interface ColorPreset {
  id: string;
  name: string;
  nameKm: string;
  primary: string;
  accent: string;
  vibrance: VibranceLevel;
  description: string;
}

/**
 * Default master palette — edit this single object to rebrand the whole site.
 */
export const MASTER_BRAND_COLOR: PaletteConfig = {
  presetId: 'electric-cobalt',
  primary: '#0057FF',
  accent: '#FF5A1F',
  autoAccent: false,
  vibrance: 'sharp',
};

/**
 * Curated high-impact presets for instant one-click rebranding.
 */
export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'electric-cobalt',
    name: 'Electric Cobalt',
    nameKm: 'ខៀវអគ្គិសនី',
    primary: '#0057FF',
    accent: '#FF5A1F',
    vibrance: 'sharp',
    description: 'Sharp flagship tech blue with electric coral pop',
  },
  {
    id: 'cyber-emerald',
    name: 'Cyber Emerald',
    nameKm: 'បៃតងត្បូងមរកត',
    primary: '#00A878',
    accent: '#FF8A00',
    vibrance: 'sharp',
    description: 'Crisp modern emerald with kinetic amber highlights',
  },
  {
    id: 'crimson-pulse',
    name: 'Crimson Pulse',
    nameKm: 'ក្រហមឆេះ',
    primary: '#E11D48',
    accent: '#F59E0B',
    vibrance: 'vivid',
    description: 'High-energy racing crimson with sharp gold accents',
  },
  {
    id: 'ultraviolet-pro',
    name: 'Ultraviolet Pro',
    nameKm: 'ស្វាយអ៊ុលត្រា',
    primary: '#6D28D9',
    accent: '#06B6D4',
    vibrance: 'vivid',
    description: 'Creative studio violet paired with neon cyan',
  },
  {
    id: 'sunset-titanium',
    name: 'Sunset Titanium',
    nameKm: 'ទឹកក្រូចថ្ងៃលិច',
    primary: '#EA580C',
    accent: '#0EA5E9',
    vibrance: 'sharp',
    description: 'Bold hardware orange balanced with cool sky blue',
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian Teal',
    nameKm: 'ខៀវក្រម៉ៅមាស',
    primary: '#0F766E',
    accent: '#D97706',
    vibrance: 'calm',
    description: 'Refined deep teal with warm metallic gold',
  },
];

// ---------------------------------------------------------------------------
// Color math helpers (RGB / HSL / Contrast)
// ---------------------------------------------------------------------------

type RGB = [number, number, number];
type HSL = [number, number, number]; // h: 0..360, s: 0..100, l: 0..100

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const wrapHue = (h: number) => ((h % 360) + 360) % 360;

export function normalizeHex(input: string, fallback = MASTER_BRAND_COLOR.primary): string {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean.split('').map(c => c + c).join('')}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): RGB {
  const n = normalizeHex(hex).slice(1);
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16),
  ];
}

export function rgbToHex([r, g, b]: RGB): string {
  return `#${[r, g, b]
    .map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

export function rgbToHsl([r, g, b]: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return [wrapHue(h), s * 100, l * 100];
}

export function hslToRgb([h, s, l]: HSL): RGB {
  const hn = wrapHue(h) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return [v, v, v];
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  return [
    Math.round(hue2rgb(hn + 1 / 3) * 255),
    Math.round(hue2rgb(hn) * 255),
    Math.round(hue2rgb(hn - 1 / 3) * 255),
  ];
}

function luminance([r, g, b]: RGB): number {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function pickInkForBg(bg: RGB): RGB {
  const lightInk: RGB = [255, 255, 255];
  const darkInk: RGB = [10, 16, 30];
  const lBg = luminance(bg);
  const cLight = (luminance(lightInk) + 0.05) / (lBg + 0.05);
  const cDark = (lBg + 0.05) / (luminance(darkInk) + 0.05);
  return cLight >= cDark ? lightInk : darkInk;
}

const fmtRgb = ([r, g, b]: RGB) => `${clamp(Math.round(r), 0, 255)} ${clamp(Math.round(g), 0, 255)} ${clamp(Math.round(b), 0, 255)}`;

/**
 * Automatically chooses a harmonious, energetic accent color from a primary hue.
 * Uses a split-complementary shift so the accent pops sharply without clashing.
 */
export function deriveAccentHex(primaryHex: string): string {
  const [h, s] = rgbToHsl(hexToRgb(primaryHex));
  const targetHue = wrapHue(h + (h >= 190 && h <= 275 ? -195 : 155));
  return rgbToHex(hslToRgb([targetHue, clamp(Math.max(s, 82), 75, 96), 54]));
}

const VIBRANCE_FACTORS: Record<VibranceLevel, { satBoost: number; neutralTint: number }> = {
  calm: { satBoost: 0.86, neutralTint: 0.55 },
  sharp: { satBoost: 1.04, neutralTint: 1.0 },
  vivid: { satBoost: 1.15, neutralTint: 1.35 },
};

export interface DerivedTheme {
  cssVars: Record<string, string>;
  resolvedAccent: string;
  preview: {
    brand: string;
    brandStrong: string;
    brandSoft: string;
    accent: string;
    bg: string;
    surface: string;
    ink: string;
    heroFrom: string;
    heroTo: string;
  };
}

/**
 * Generates ALL CSS variables for the entire site from a single PaletteConfig.
 */
export function deriveThemeTokens(config: PaletteConfig, isDark: boolean): DerivedTheme {
  const primaryHex = normalizeHex(config.primary);
  const accentHex = config.autoAccent ? deriveAccentHex(primaryHex) : normalizeHex(config.accent);
  const [ph, ps, pl] = rgbToHsl(hexToRgb(primaryHex));
  const [ah, as, al] = rgbToHsl(hexToRgb(accentHex));
  const { satBoost, neutralTint } = VIBRANCE_FACTORS[config.vibrance];

  const brandSat = clamp(ps * satBoost, 28, 100);
  const accentSat = clamp(as * satBoost, 35, 100);

  // Core brand tones
  const brand: RGB = isDark
    ? hslToRgb([ph, clamp(brandSat, 62, 100), clamp(pl + 16, 58, 70)])
    : hslToRgb([ph, brandSat, clamp(pl, 38, 54)]);
  const brandStrong: RGB = isDark
    ? hslToRgb([ph, clamp(brandSat, 62, 100), clamp(pl + 24, 66, 78)])
    : hslToRgb([ph, clamp(brandSat + 4, 40, 100), clamp(pl - 10, 26, 42)]);
  const brandSoft: RGB = isDark
    ? hslToRgb([ph, clamp(brandSat * 0.45, 22, 48), 18])
    : hslToRgb([ph, clamp(brandSat * 0.72, 35, 88), 94]);
  const brandGlow: RGB = hslToRgb([wrapHue(ph + 12), clamp(brandSat + 6, 70, 100), isDark ? 62 : 56]);
  const brandInk: RGB = pickInkForBg(brand);

  // Accent tones (prices, flash CTAs, camera/shoot sparks)
  const accent: RGB = isDark
    ? hslToRgb([ah, clamp(accentSat, 68, 100), clamp(al + 8, 56, 68)])
    : hslToRgb([ah, accentSat, clamp(al, 42, 56)]);
  const accentSoft: RGB = isDark
    ? hslToRgb([ah, clamp(accentSat * 0.45, 22, 48), 19])
    : hslToRgb([ah, clamp(accentSat * 0.8, 40, 92), 94]);
  const accentInk: RGB = pickInkForBg(accent);

  // Brand-harmonized neutrals: changing primary hue subtly refreshes the whole canvas
  const tintS = (base: number) => clamp(base * neutralTint, 4, 34);
  const bg: RGB = isDark ? hslToRgb([ph, tintS(26), 6.5]) : hslToRgb([ph, tintS(28), 97]);
  const surface: RGB = isDark ? hslToRgb([ph, tintS(24), 10.5]) : [255, 255, 255];
  const surface2: RGB = isDark ? hslToRgb([ph, tintS(24), 15]) : hslToRgb([ph, tintS(26), 94]);
  const ink: RGB = isDark ? hslToRgb([ph, tintS(20), 94]) : hslToRgb([ph, tintS(32), 11]);
  const muted: RGB = isDark ? hslToRgb([ph, tintS(16), 65]) : hslToRgb([ph, tintS(16), 41]);
  const line: RGB = isDark ? hslToRgb([ph, tintS(20), 21]) : hslToRgb([ph, tintS(22), 88]);

  // Hero gradient (always dramatic, deep, sharp, high-contrast)
  const heroFrom: RGB = isDark
    ? hslToRgb([ph, clamp(brandSat * 0.62, 34, 72), 11])
    : hslToRgb([ph, clamp(brandSat * 0.68, 40, 76), 13]);
  const heroVia: RGB = isDark
    ? hslToRgb([wrapHue(ph + 18), clamp(brandSat * 0.72, 42, 82), 18])
    : hslToRgb([wrapHue(ph + 16), clamp(brandSat * 0.82, 48, 88), 22]);
  const heroTo: RGB = hslToRgb([wrapHue(ah - 8), clamp(accentSat * 0.6, 36, 76), isDark ? 16 : 20]);

  // Semantic colors (harmonized saturation)
  const ok: RGB = isDark ? hslToRgb([152, 68, 55]) : hslToRgb([152, 74, 34]);
  const okInk: RGB = pickInkForBg(ok);
  const danger: RGB = isDark ? hslToRgb([355, 86, 66]) : hslToRgb([354, 78, 50]);
  const info: RGB = hslToRgb([wrapHue(ph + 190 > 300 ? 198 : 204), 86, isDark ? 62 : 45]);
  const amber: RGB = accent; // Re-map legacy `amber` token directly to harmonized accent

  // Product photo stage & modal overlay
  const mediaBg: RGB = isDark ? hslToRgb([ph, tintS(14), 96]) : [255, 255, 255];
  const overlay: RGB = hslToRgb([ph, 40, 4]);

  // Hero foreground tokens (never hardcoded white)
  const onHero: RGB = [248, 250, 255];
  const onHeroMuted: RGB = hslToRgb([ph, 24, 82]);

  const cssVars: Record<string, string> = {
    '--bg': fmtRgb(bg),
    '--surface': fmtRgb(surface),
    '--surface-2': fmtRgb(surface2),
    '--ink': fmtRgb(ink),
    '--muted': fmtRgb(muted),
    '--line': fmtRgb(line),
    '--brand': fmtRgb(brand),
    '--brand-strong': fmtRgb(brandStrong),
    '--brand-soft': fmtRgb(brandSoft),
    '--brand-glow': fmtRgb(brandGlow),
    '--brand-ink': fmtRgb(brandInk),
    '--accent': fmtRgb(accent),
    '--accent-soft': fmtRgb(accentSoft),
    '--accent-ink': fmtRgb(accentInk),
    '--amber': fmtRgb(amber),
    '--ok': fmtRgb(ok),
    '--ok-ink': fmtRgb(okInk),
    '--danger': fmtRgb(danger),
    '--info': fmtRgb(info),
    '--hero-from': fmtRgb(heroFrom),
    '--hero-via': fmtRgb(heroVia),
    '--hero-to': fmtRgb(heroTo),
    '--on-hero': fmtRgb(onHero),
    '--on-hero-muted': fmtRgb(onHeroMuted),
    '--media-bg': fmtRgb(mediaBg),
    '--overlay': fmtRgb(overlay),
  };

  return {
    cssVars,
    resolvedAccent: accentHex,
    preview: {
      brand: rgbToHex(brand),
      brandStrong: rgbToHex(brandStrong),
      brandSoft: rgbToHex(brandSoft),
      accent: rgbToHex(accent),
      bg: rgbToHex(bg),
      surface: rgbToHex(surface),
      ink: rgbToHex(ink),
      heroFrom: rgbToHex(heroFrom),
      heroTo: rgbToHex(heroTo),
    },
  };
}

export function applyPaletteToDocument(config: PaletteConfig, isDark: boolean): DerivedTheme {
  const derived = deriveThemeTokens(config, isDark);
  const root = document.documentElement;
  for (const [key, value] of Object.entries(derived.cssVars)) {
    root.style.setProperty(key, value);
  }
  root.dataset.vibrance = config.vibrance;
  return derived;
}

export function exportThemeCss(config: PaletteConfig): string {
  const light = deriveThemeTokens(config, false).cssVars;
  const dark = deriveThemeTokens(config, true).cssVars;
  const formatBlock = (vars: Record<string, string>) =>
    Object.entries(vars)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n');
  return `:root {\n${formatBlock(light)}\n}\n\n.dark {\n${formatBlock(dark)}\n}`;
}

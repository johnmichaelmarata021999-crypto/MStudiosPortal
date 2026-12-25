export type ThemeId =
  | 'ivory-elegance'
  | 'midnight-luxury'
  | 'sage-serenity'
  | 'rose-elegance'
  | 'ocean-blue'
  | 'mocha-classic'
  | 'pure-minimalist'
  | 'burgundy-royale';

export interface PortalTheme {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  swatches: [string, string, string, string];
  vars: {
    bg: string;
    bgAlt: string;
    glowA: string;
    glowB: string;
    surface: string;
    surfaceStrong: string;
    surfaceHover: string;
    border: string;
    borderStrong: string;
    text: string;
    textMuted: string;
    accent: string;
    accentHover: string;
    accentText: string;
    accentSoft: string;
    gold: string;
    focus: string;
    shadow: string;
    inputBg: string;
    scrim: string;
  };
}

export const DEFAULT_THEME_ID: ThemeId = 'ivory-elegance';

export const PORTAL_THEMES: PortalTheme[] = [
  {
    id: 'ivory-elegance',
    name: 'Ivory Elegance',
    description: 'Warm ivory, champagne beige, soft white, and muted gold.',
    isDark: false,
    swatches: ['#F6F1E7', '#E6DAC6', '#FFFFFF', '#A98A54'],
    vars: {
      bg: '#F6F1E7',
      bgAlt: '#ECE3D3',
      glowA: 'rgba(255, 255, 255, 0.92)',
      glowB: 'rgba(200, 182, 157, 0.34)',
      surface: 'rgba(255, 252, 247, 0.86)',
      surfaceStrong: 'rgba(255, 255, 255, 0.96)',
      surfaceHover: 'rgba(255, 255, 255, 0.98)',
      border: 'rgba(130, 108, 76, 0.24)',
      borderStrong: 'rgba(92, 74, 52, 0.42)',
      text: '#3A3024',
      textMuted: '#63533F',
      accent: '#4A3C2C',
      accentHover: '#352B1F',
      accentText: '#FFFDF9',
      accentSoft: 'rgba(169, 138, 84, 0.14)',
      gold: '#9B7C44',
      focus: '#7A5E2C',
      shadow: '0 18px 40px -20px rgba(58, 48, 36, 0.22)',
      inputBg: '#FFFFFF',
      scrim: 'rgba(34, 27, 20, 0.72)',
    },
  },
  {
    id: 'midnight-luxury',
    name: 'Midnight Luxury',
    description: 'Deep charcoal, matte black, champagne gold, and warm white.',
    isDark: true,
    swatches: ['#151517', '#0C0C0E', '#D4B475', '#F7F3EA'],
    vars: {
      bg: '#141416',
      bgAlt: '#0D0D0F',
      glowA: 'rgba(212, 180, 117, 0.14)',
      glowB: 'rgba(255, 255, 255, 0.05)',
      surface: 'rgba(30, 30, 34, 0.88)',
      surfaceStrong: 'rgba(39, 39, 44, 0.96)',
      surfaceHover: 'rgba(48, 48, 54, 0.98)',
      border: 'rgba(212, 180, 117, 0.26)',
      borderStrong: 'rgba(212, 180, 117, 0.54)',
      text: '#F7F3EA',
      textMuted: '#CFC6B5',
      accent: '#DFC183',
      accentHover: '#ECD39D',
      accentText: '#141416',
      accentSoft: 'rgba(212, 180, 117, 0.16)',
      gold: '#DFC183',
      focus: '#ECD39D',
      shadow: '0 22px 48px -20px rgba(0, 0, 0, 0.62)',
      inputBg: '#1F1F23',
      scrim: 'rgba(6, 6, 8, 0.82)',
    },
  },
  {
    id: 'sage-serenity',
    name: 'Sage Serenity',
    description: 'Muted sage green, cream, soft olive, and warm beige.',
    isDark: false,
    swatches: ['#DCE4D8', '#F6F4EC', '#6B7A62', '#DDD5C4'],
    vars: {
      bg: '#EDF0E8',
      bgAlt: '#DFE5D8',
      glowA: 'rgba(255, 254, 249, 0.9)',
      glowB: 'rgba(134, 151, 122, 0.24)',
      surface: 'rgba(252, 252, 248, 0.88)',
      surfaceStrong: 'rgba(255, 255, 255, 0.96)',
      surfaceHover: 'rgba(255, 255, 255, 0.99)',
      border: 'rgba(84, 99, 76, 0.24)',
      borderStrong: 'rgba(60, 74, 53, 0.42)',
      text: '#283124',
      textMuted: '#4A5743',
      accent: '#3F4F38',
      accentHover: '#2D3A28',
      accentText: '#FBFBF8',
      accentSoft: 'rgba(107, 122, 98, 0.14)',
      gold: '#7A7656',
      focus: '#3F4F38',
      shadow: '0 18px 40px -20px rgba(40, 49, 36, 0.2)',
      inputBg: '#FFFFFF',
      scrim: 'rgba(26, 33, 23, 0.72)',
    },
  },
  {
    id: 'rose-elegance',
    name: 'Rose Elegance',
    description: 'Dusty rose, blush pink, ivory, and soft champagne.',
    isDark: false,
    swatches: ['#B88587', '#F6E8E7', '#FCF8F6', '#D9C6AE'],
    vars: {
      bg: '#F8F0EE',
      bgAlt: '#EFE1DE',
      glowA: 'rgba(255, 252, 251, 0.94)',
      glowB: 'rgba(184, 133, 135, 0.24)',
      surface: 'rgba(255, 252, 251, 0.88)',
      surfaceStrong: 'rgba(255, 255, 255, 0.96)',
      surfaceHover: 'rgba(255, 255, 255, 0.99)',
      border: 'rgba(138, 86, 90, 0.24)',
      borderStrong: 'rgba(112, 65, 69, 0.44)',
      text: '#3F2729',
      textMuted: '#6A4649',
      accent: '#7A4247',
      accentHover: '#5E3034',
      accentText: '#FFFDFC',
      accentSoft: 'rgba(184, 133, 135, 0.16)',
      gold: '#9D7B57',
      focus: '#7A4247',
      shadow: '0 18px 40px -20px rgba(63, 39, 41, 0.2)',
      inputBg: '#FFFFFF',
      scrim: 'rgba(42, 24, 26, 0.72)',
    },
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Deep navy, dusty blue, pearl white, and silver accents.',
    isDark: false,
    swatches: ['#1F344D', '#6D8AA8', '#F6F8FB', '#C6CFD9'],
    vars: {
      bg: '#EEF3F8',
      bgAlt: '#DFE8F1',
      glowA: 'rgba(255, 255, 255, 0.94)',
      glowB: 'rgba(109, 138, 168, 0.24)',
      surface: 'rgba(252, 253, 255, 0.88)',
      surfaceStrong: 'rgba(255, 255, 255, 0.97)',
      surfaceHover: 'rgba(255, 255, 255, 0.99)',
      border: 'rgba(31, 52, 77, 0.22)',
      borderStrong: 'rgba(31, 52, 77, 0.42)',
      text: '#162436',
      textMuted: '#3E556E',
      accent: '#1F344D',
      accentHover: '#142437',
      accentText: '#F8FAFD',
      accentSoft: 'rgba(31, 52, 77, 0.1)',
      gold: '#5E7894',
      focus: '#1F344D',
      shadow: '0 18px 40px -20px rgba(22, 36, 54, 0.2)',
      inputBg: '#FFFFFF',
      scrim: 'rgba(14, 24, 38, 0.74)',
    },
  },
  {
    id: 'mocha-classic',
    name: 'Mocha Classic',
    description: 'Rich mocha, warm taupe, cream, and soft bronze.',
    isDark: false,
    swatches: ['#5A4032', '#9C8474', '#F5EFE7', '#B58963'],
    vars: {
      bg: '#F3ECE4',
      bgAlt: '#E7DCD0',
      glowA: 'rgba(255, 252, 247, 0.92)',
      glowB: 'rgba(156, 132, 116, 0.28)',
      surface: 'rgba(253, 249, 244, 0.88)',
      surfaceStrong: 'rgba(255, 253, 250, 0.96)',
      surfaceHover: 'rgba(255, 255, 255, 0.99)',
      border: 'rgba(90, 64, 50, 0.24)',
      borderStrong: 'rgba(90, 64, 50, 0.45)',
      text: '#332219',
      textMuted: '#5C4436',
      accent: '#52382B',
      accentHover: '#3C281E',
      accentText: '#FFFBF6',
      accentSoft: 'rgba(181, 137, 99, 0.16)',
      gold: '#966A43',
      focus: '#52382B',
      shadow: '0 18px 40px -20px rgba(51, 34, 25, 0.24)',
      inputBg: '#FFFFFF',
      scrim: 'rgba(31, 20, 14, 0.74)',
    },
  },
  {
    id: 'pure-minimalist',
    name: 'Pure Minimalist',
    description: 'Pure white, light gray, charcoal, and subtle silver.',
    isDark: false,
    swatches: ['#FFFFFF', '#EFEFF1', '#1D1D1F', '#C7C7CC'],
    vars: {
      bg: '#F5F5F7',
      bgAlt: '#E8E8EC',
      glowA: 'rgba(255, 255, 255, 0.98)',
      glowB: 'rgba(199, 199, 204, 0.26)',
      surface: 'rgba(255, 255, 255, 0.9)',
      surfaceStrong: 'rgba(255, 255, 255, 0.98)',
      surfaceHover: '#FFFFFF',
      border: 'rgba(29, 29, 31, 0.16)',
      borderStrong: 'rgba(29, 29, 31, 0.34)',
      text: '#161618',
      textMuted: '#4E4E54',
      accent: '#1D1D1F',
      accentHover: '#000000',
      accentText: '#FFFFFF',
      accentSoft: 'rgba(29, 29, 31, 0.08)',
      gold: '#5E5E66',
      focus: '#1D1D1F',
      shadow: '0 18px 40px -20px rgba(22, 22, 24, 0.16)',
      inputBg: '#FFFFFF',
      scrim: 'rgba(12, 12, 14, 0.74)',
    },
  },
  {
    id: 'burgundy-royale',
    name: 'Burgundy Royale',
    description: 'Deep burgundy, warm ivory, muted gold, and soft champagne.',
    isDark: true,
    swatches: ['#4B1B24', '#F7F1E5', '#D6B67A', '#E8D8BE'],
    vars: {
      bg: '#311219',
      bgAlt: '#240C12',
      glowA: 'rgba(214, 182, 122, 0.15)',
      glowB: 'rgba(120, 42, 58, 0.34)',
      surface: 'rgba(66, 25, 34, 0.88)',
      surfaceStrong: 'rgba(82, 31, 42, 0.95)',
      surfaceHover: 'rgba(94, 37, 49, 0.98)',
      border: 'rgba(214, 182, 122, 0.3)',
      borderStrong: 'rgba(214, 182, 122, 0.56)',
      text: '#FAF3E7',
      textMuted: '#E0D1BC',
      accent: '#DFC186',
      accentHover: '#EDD49E',
      accentText: '#2A0F15',
      accentSoft: 'rgba(214, 182, 122, 0.18)',
      gold: '#DFC186',
      focus: '#EDD49E',
      shadow: '0 22px 48px -20px rgba(18, 4, 8, 0.6)',
      inputBg: '#3D1720',
      scrim: 'rgba(22, 6, 10, 0.8)',
    },
  },
];

export function getThemeById(themeId?: string | null): PortalTheme {
  return (
    PORTAL_THEMES.find((t) => t.id === themeId) ||
    PORTAL_THEMES[0]
  );
}

export function getThemeInlineStyle(themeId?: string | null): Record<string, string> {
  const theme = getThemeById(themeId);
  return {
    '--theme-bg': theme.vars.bg,
    '--theme-bg-alt': theme.vars.bgAlt,
    '--theme-glow-a': theme.vars.glowA,
    '--theme-glow-b': theme.vars.glowB,
    '--theme-surface': theme.vars.surface,
    '--theme-surface-strong': theme.vars.surfaceStrong,
    '--theme-surface-hover': theme.vars.surfaceHover,
    '--theme-border': theme.vars.border,
    '--theme-border-strong': theme.vars.borderStrong,
    '--theme-text': theme.vars.text,
    '--theme-text-muted': theme.vars.textMuted,
    '--theme-accent': theme.vars.accent,
    '--theme-accent-hover': theme.vars.accentHover,
    '--theme-accent-text': theme.vars.accentText,
    '--theme-accent-soft': theme.vars.accentSoft,
    '--theme-gold': theme.vars.gold,
    '--theme-focus': theme.vars.focus,
    '--theme-shadow': theme.vars.shadow,
    '--theme-input-bg': theme.vars.inputBg,
    '--theme-scrim': theme.vars.scrim,
  };
}

export function applyThemeToDocument(themeId?: string | null): void {
  if (typeof document === 'undefined') return;
  const theme = getThemeById(themeId);
  const root = document.documentElement;
  const vars = getThemeInlineStyle(theme.id);
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
  root.dataset.theme = theme.id;
  if (theme.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.vars.bg);
  }
}

import type { PortalState } from '../types/portal';

export interface PortalThemeCache {
  themeId?: ThemeId;
  bg?: string;
}

const LEGACY_BOOT_KEYS = ['ms_portal_boot_cache_v1', 'ms_portal_boot_cache_v2'];
const LEGACY_SESSION_KEYS = ['ms_bootloader_seen_v2', 'ms_bootloader_seen_v3'];
const THEME_CACHE_KEY = 'ms_portal_theme_cache_v1';
const PUBLISHED_PORTAL_CACHE_KEY = 'ms_portal_published_v1';

export function readThemeCache(): PortalThemeCache | null {
  try {
    if (typeof window === 'undefined') return null;
    for (const key of LEGACY_BOOT_KEYS) {
      window.localStorage?.removeItem(key);
    }
    for (const key of LEGACY_SESSION_KEYS) {
      window.sessionStorage?.removeItem(key);
    }
    const raw = window.localStorage?.getItem(THEME_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PortalThemeCache;
  } catch {
    return null;
  }
}

export function saveThemeCache(cache: PortalThemeCache): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const theme = getThemeById(cache.themeId);
    window.localStorage.setItem(
      THEME_CACHE_KEY,
      JSON.stringify({
        themeId: theme.id,
        bg: theme.vars.bg,
      })
    );
  } catch {
    // Ignore storage unavailability
  }
}

function stripLargeInlineDataUrls(value: unknown): unknown {
  if (typeof value === 'string') {
    if (value.startsWith('data:') && value.length > 80_000) {
      return '';
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(stripLargeInlineDataUrls);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = stripLargeInlineDataUrls(v);
    }
    return out;
  }
  return value;
}

export function readPublishedPortalCache(): PortalState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(PUBLISHED_PORTAL_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortalState;
    if (!parsed || typeof parsed !== 'object' || !parsed.appearance) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePublishedPortalCache(state: PortalState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const sanitized = stripLargeInlineDataUrls(state);
    window.localStorage.setItem(PUBLISHED_PORTAL_CACHE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota / unavailability
  }
}

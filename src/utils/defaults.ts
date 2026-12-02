import { BootloaderFormat, PortalState, WeddingPortal, WeddingThemePreset } from '../types/portal';

export const BRAND_COLORS = {
  canvasWhite: '#F4F4F6',
  frostedWhite: '#FAFAFB',
  silverHairline: '#D4D4D8',
  zincMuted: '#52525B',
  obsidianBlack: '#09090B',
  pureWhite: '#FFFFFF',
} as const;

export const WEDDING_COLORS = {
  frostedIvory: '#FAF7F2',
  warmBeige: '#EFE6D8',
  champagne: '#E8DEC8',
  softCream: '#FDFBF7',
  mutedGold: '#9E8057',
  champagneGoldBorder: '#C8B28E',
  darkBrown: '#3A2E24',
  mutedBrown: '#6B5846',
} as const;

export const DEFAULT_WEDDING_PORTAL_SLUG = 'arellano-caballar';

export interface WeddingPresetOption {
  preset: WeddingThemePreset;
  label: string;
  subtitle: string;
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  cardOpacity: number;
  blurIntensity: number;
  borderRadius: number;
}

export const WEDDING_THEME_PRESETS: WeddingPresetOption[] = [
  {
    preset: 'champagne-ivory',
    label: 'Champagne Ivory',
    subtitle: 'Warm ivory & muted gold',
    backgroundColor: '#F5EFE4',
    accentColor: '#9E8057',
    textColor: '#36291F',
    cardOpacity: 76,
    blurIntensity: 24,
    borderRadius: 24,
  },
  {
    preset: 'warm-beige',
    label: 'Warm Beige Silk',
    subtitle: 'Toasted silk & espresso',
    backgroundColor: '#EFE4D3',
    accentColor: '#8B6D46',
    textColor: '#36291F',
    cardOpacity: 78,
    blurIntensity: 22,
    borderRadius: 22,
  },
  {
    preset: 'soft-cream',
    label: 'Soft Cream Pearl',
    subtitle: 'Porcelain light & honey gold',
    backgroundColor: '#FDFBF7',
    accentColor: '#B6986C',
    textColor: '#36291F',
    cardOpacity: 82,
    blurIntensity: 20,
    borderRadius: 26,
  },
  {
    preset: 'noir-glass',
    label: 'Noir Studio Glass',
    subtitle: 'Obsidian dark & champagne',
    backgroundColor: '#111114',
    accentColor: '#D6BC96',
    textColor: '#F7F4EE',
    cardOpacity: 58,
    blurIntensity: 26,
    borderRadius: 22,
  },
  {
    preset: 'rose-blush',
    label: 'Blush Linen',
    subtitle: 'Muted blush & warm bronze',
    backgroundColor: '#F6ECE9',
    accentColor: '#A37A74',
    textColor: '#3B2A28',
    cardOpacity: 76,
    blurIntensity: 24,
    borderRadius: 26,
  },
  {
    preset: 'sage-atelier',
    label: 'Botanical Sage',
    subtitle: 'Muted olive & warm ivory',
    backgroundColor: '#ECEFE9',
    accentColor: '#6D7A63',
    textColor: '#262E22',
    cardOpacity: 78,
    blurIntensity: 22,
    borderRadius: 24,
  },
];

export const INITIAL_ARELLANO_CABALLAR_PORTAL: WeddingPortal = {
  slug: DEFAULT_WEDDING_PORTAL_SLUG,
  coupleName: 'Mr. and Mrs. Arellano Caballar',
  weddingDate: '12.03.26',
  monogramText: 'A & C',
  monogramImageUrl: '',
  backdropImageUrl: '',
  welcomeMessage:
    "Welcome to our wedding gallery. Thank you for being part of our special day. Explore and relive the beautiful memories we've created together.",
  footerText: 'Curated by M Studios',
  isPublished: true,
  theme: {
    preset: 'champagne-ivory',
    backgroundColor: '#F5EFE4',
    accentColor: '#9E8057',
    textColor: '#36291F',
    buttonStyle: 'glass',
    typography: 'editorial-serif',
    cardOpacity: 76,
    blurIntensity: 24,
    borderRadius: 24,
    backdropOpacity: 18,
    backdropBlur: 28,
    photoLayout: 'grid',
    showMonogram: true,
  },
  links: [],
  photos: [],
};

export const LEGACY_BOOTLOADER_ASSET = '/assets/aistudio/gemini_generated_video_3bc53f9e_8522c330.mp4';
export const BOOTLOADER_ASSET = '/assets/aistudio/gemini_generated_video_a1e0590f_6d38c463.mp4';
export const CURRENT_BOOTLOADER_VERSION = 3;

export const BOOTLOADER_CONFIG: {
  assetPath: string;
  format: BootloaderFormat;
  durationMs: number;
  fallbackTimeoutMs: number;
} = {
  assetPath: BOOTLOADER_ASSET,
  format: 'mp4',
  durationMs: 10500,
  fallbackTimeoutMs: 15000,
};

export const BOOTSTRAPPED_ADMIN_EMAIL = 'mstudiosdofficial@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'mstudiosdofficial@gmail.com',
  'johnmichaelmarata021999@gmail.com',
] as const;

export const INITIAL_PORTAL_STATE: PortalState = {
  slug: 'm-studios',
  businessName: 'M STUDIOS PORTAL',
  brandTitle: 'M Studios',
  tagline: '',
  bio: 'From elegant portraits to cinematic storytelling, we transform moments into timeless works of art.',
  logoUrl: '',
  profileImageUrl: '',
  bannerUrl: '/src/assets/images/m_studios_banner_1796139900425.jpg',
  locationText: 'M Studios Atelier · Add your studio street address in Admin Settings',
  locationMapUrl: 'https://maps.google.com/?q=Photography+Studio',
  studioHours: 'By Appointment · Tue – Sun, 9:00 AM – 6:30 PM',
  appearance: {
    backgroundColor: '#F4F4F6',
    accentColor: '#09090B',
    cardOpacity: 74,
    blurIntensity: 22,
    borderRadius: 24,
    defaultButtonStyle: 'premium-glass',
    typography: 'editorial-serif',
    showBanner: true,
    showServices: true,
    showPortfolio: true,
    showPromotions: true,
    bootloaderEnabled: true,
    bootloaderAsset: BOOTLOADER_ASSET,
    bootloaderFormat: 'mp4',
    bootloaderDurationMs: 10500,
    bootloaderVersion: CURRENT_BOOTLOADER_VERSION,
    showWelcomeScreen: true,
  },
  links: [],
  socials: [],
  services: [],
  promotions: [],
  portfolio: [],
};

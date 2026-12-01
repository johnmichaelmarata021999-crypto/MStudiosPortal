export type ButtonStyleType =
  | 'standard-glass'
  | 'premium-glass'
  | 'minimal-outline'
  | 'image-thumbnail'
  | 'featured-promo';

export type LinkActionType =
  | 'external'
  | 'booking'
  | 'portfolio'
  | 'services'
  | 'contact'
  | 'location'
  | 'promotions';

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'messenger'
  | 'whatsapp'
  | 'email'
  | 'phone';

export type UserRole = 'administrator' | 'client';

export type BootloaderFormat = 'mp4' | 'webm' | 'gif' | 'lottie';

export type WeddingLinkType =
  | 'google-drive'
  | 'website'
  | 'facebook'
  | 'instagram'
  | 'tiktok';

export type WeddingThemePreset =
  | 'champagne-ivory'
  | 'warm-beige'
  | 'soft-cream'
  | 'noir-glass'
  | 'rose-blush'
  | 'sage-atelier';

export type WeddingButtonStyle = 'glass' | 'solid' | 'outline' | 'shadow';
export type WeddingTypographyStyle = 'editorial-serif' | 'modern-sans' | 'classic-italic';
export type WeddingPhotoLayout = 'grid' | 'carousel';

export interface WeddingLink {
  id: string;
  title: string;
  description?: string;
  url: string;
  linkType: WeddingLinkType;
  icon: string;
  iconUrl?: string;
  featured?: boolean;
  visible: boolean;
  order: number;
}

export interface WeddingPhoto {
  id: string;
  url: string;
  caption?: string;
  visible: boolean;
  order: number;
}

export interface WeddingTheme {
  preset: WeddingThemePreset;
  backgroundColor: string;
  accentColor: string;
  textColor?: string;
  buttonStyle?: WeddingButtonStyle;
  typography?: WeddingTypographyStyle;
  cardOpacity: number;
  blurIntensity: number;
  borderRadius: number;
  backdropOpacity?: number;
  backdropBlur?: number;
  photoLayout?: WeddingPhotoLayout;
  showMonogram?: boolean;
}

export interface WeddingPortal {
  slug: string;
  coupleName: string;
  weddingDate: string;
  monogramText: string;
  monogramImageUrl: string;
  backdropImageUrl: string;
  welcomeMessage: string;
  footerText: string;
  isPublished: boolean;
  theme: WeddingTheme;
  links: WeddingLink[];
  photos: WeddingPhoto[];
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface PortalLink {
  id: string;
  title: string;
  url: string;
  description?: string;
  icon: string;
  thumbnailUrl?: string;
  enabled: boolean;
  style: ButtonStyleType;
  featured: boolean;
  openInNewTab: boolean;
  actionType: LinkActionType;
  order: number;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  enabled: boolean;
  order: number;
}

export interface PhotographyService {
  id: string;
  title: string;
  category: string;
  description: string;
  price: string;
  thumbnailUrl: string;
  inquiryUrl: string;
  bookingUrl: string;
  enabled: boolean;
  order: number;
}

export interface PromotionItem {
  id: string;
  title: string;
  subtitle: string;
  bannerUrl: string;
  ctaLabel: string;
  url: string;
  visible: boolean;
  startDate: string;
  endDate: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  aspectRatio: 'portrait' | 'landscape' | 'square';
  caption: string;
  order: number;
}

export interface AppearanceSettings {
  backgroundColor: string;
  accentColor: string;
  cardOpacity: number;
  blurIntensity: number;
  borderRadius: number;
  defaultButtonStyle: ButtonStyleType;
  typography: 'editorial-serif' | 'modern-clean';
  showBanner: boolean;
  showServices: boolean;
  showPortfolio: boolean;
  showPromotions: boolean;
  bootloaderEnabled: boolean;
  bootloaderAsset: string;
  bootloaderFormat: BootloaderFormat;
  bootloaderDurationMs: number;
  bootloaderVersion?: number;
  showWelcomeScreen?: boolean;
}

export interface PortalState {
  slug: string;
  businessName: string;
  brandTitle: string;
  tagline: string;
  bio: string;
  logoUrl: string;
  profileImageUrl: string;
  bannerUrl: string;
  locationText: string;
  locationMapUrl: string;
  studioHours: string;
  appearance: AppearanceSettings;
  links: PortalLink[];
  socials: SocialLink[];
  services: PhotographyService[];
  promotions: PromotionItem[];
  portfolio: PortfolioItem[];
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminRecord {
  uid: string;
  email: string;
  grantedBy: string;
  createdAt?: unknown;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'link_click'
  | 'service_click'
  | 'portfolio_view';

export interface AnalyticsEventRecord {
  id?: string;
  type: AnalyticsEventType;
  targetId: string;
  targetLabel: string;
  dateKey: string;
  sessionHash: string;
  createdAt?: unknown;
}

export interface AnalyticsSummary {
  totalViews: number;
  uniqueSessions: number;
  totalClicks: number;
  clicksByLink: Array<{ id: string; label: string; count: number }>;
  popularServices: Array<{ id: string; label: string; count: number }>;
  dailyActivity: Array<{ dateKey: string; views: number; clicks: number }>;
  recentEvents: AnalyticsEventRecord[];
}

export interface InquirySubmission {
  id?: string;
  name: string;
  email: string;
  serviceType: string;
  preferredDate: string;
  message: string;
  status: 'new' | 'reviewed' | 'archived';
  createdAt?: unknown;
}

import { ThemeId } from '../utils/themes';
import { FooterFontId } from '../utils/fonts';

export type ButtonStyleType =
  | 'standard-glass'
  | 'premium-glass'
  | 'minimal-outline'
  | 'image-thumbnail'
  | 'featured-promo';

export type LinkEdgeLightType =
  | 'none'
  | 'running-gold'
  | 'running-white'
  | 'running-aurora'
  | 'running-ocean'
  | 'running-rose'
  | 'neon-pulse'
  | 'rainbow-prism'
  | 'spark-chase';

export type LinkAnimationType =
  | 'none'
  | 'breathe'
  | 'wiggle'
  | 'float'
  | 'shimmer'
  | 'glow'
  | 'pulse'
  | 'bounce'
  | 'sway';

export type LinkActionType =
  | 'external'
  | 'booking'
  | 'portfolio'
  | 'services'
  | 'contact'
  | 'location'
  | 'promotions'
  | 'events';

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'messenger'
  | 'whatsapp'
  | 'email'
  | 'phone';

export type UserRole = 'administrator';

export type EventCategory = 'Wedding' | 'Birthday' | 'Portrait' | 'Couple' | 'Family' | 'Event';

export type EventDeliveryStatus = 'Preparing' | 'In Progress' | 'Partially Delivered' | 'Delivered';

export type EventLinkKind = 'photo' | 'video' | 'drive' | 'website' | 'download';

export interface EventLinkItem {
  id: string;
  label: string;
  description: string;
  url: string;
  kind: EventLinkKind;
  isGoogleDrive?: boolean;
  requiresPermissionNote?: boolean;
  order: number;
}

export interface EventAnnouncement {
  id: string;
  title: string;
  message: string;
  date: string;
}

export interface StudioEvent {
  id: string;
  slug: string;
  title: string;
  clientNames: string;
  category: EventCategory;
  eventDate: string;
  location: string;
  coverImageUrl: string;
  description: string;
  deliveryStatus: EventDeliveryStatus;
  deliveryNote: string;
  themeId: ThemeId | '';
  published: boolean;
  contactEmail: string;
  contactPhone: string;
  contactNote: string;
  driveAccessHelp: string;
  links: EventLinkItem[];
  announcements: EventAnnouncement[];
  updatedBy?: string;
  updatedAt?: unknown;
  createdAt?: unknown;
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
  edgeLight?: LinkEdgeLightType;
  animation?: LinkAnimationType;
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
  mediaType?: 'photo' | 'film';
  imageUrl: string;
  photos?: string[];
  videoUrl?: string;
  aspectRatio: 'portrait' | 'landscape' | 'square';
  caption: string;
  visible: boolean;
  order: number;
}

export interface ClientReview {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  serviceType: string;
  rating: number;
  quote: string;
  eventDate: string;
  visible: boolean;
  order: number;
}

export interface AppearanceSettings {
  themeId?: ThemeId;
  backgroundColor: string;
  backgroundImageUrl: string;
  accentColor: string;
  cardOpacity: number;
  blurIntensity: number;
  borderRadius: number;
  spacing: 'compact' | 'comfortable' | 'airy';
  animationsEnabled: boolean;
  defaultButtonStyle: ButtonStyleType;
  typography: 'editorial-serif' | 'modern-clean';
  showBanner: boolean;
  showServices: boolean;
  showPortfolio: boolean;
  showPromotions: boolean;
  showFooter?: boolean;
  footerTitle?: string;
  footerTagline?: string;
  footerTitleFont?: FooterFontId;
  footerTaglineFont?: FooterFontId;
  footerShowTitle?: boolean;
  footerShowTagline?: boolean;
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
  reviews: ClientReview[];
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

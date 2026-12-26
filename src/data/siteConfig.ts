// REPLACE ALL [PLACEHOLDER] VALUES WITH VERIFIED CHURCH INFORMATION.

export interface NavItem {
  label: string;
  to: string;
}

export interface SocialLink {
  id: 'facebook' | 'instagram' | 'youtube' | 'x';
  label: string;
  url: string;
}

export interface LiveStreamConfig {
  /**
   * YouTube Channel ID (starts with "UC...").
   * Never invent a channel ID. Leave as the placeholder until supplied.
   */
  youtubeChannelId: string;
  /**
   * Optional specific YouTube video ID for a scheduled stream or replay.
   * When set, overrides the channel live stream URL.
   */
  manualOverrideVideoId: string;
  /**
   * Manual live switch:
   * - null: derive status from verified service schedule windows (if supplied)
   * - true: force "Live now" state across the site
   * - false: force offline "Next service" state
   */
  isLiveOverride: null | boolean;
  /**
   * Optional YouTube live chat panel (only displayed when chatEnabled is true
   * AND manualOverrideVideoId is set).
   */
  chatEnabled: boolean;
}

export interface NotificationsConfig {
  enabled: boolean;
  /**
   * Free web push provider adapter name.
   * Set to "onesignal" once your OneSignal account is connected.
   */
  pushProvider: '' | 'onesignal';
  /**
   * PUBLIC app ID only (never put REST API keys or secrets in the frontend).
   */
  pushAppId: string;
  titleTemplate: string;
  bodyTemplate: string;
  whatsappChannelUrl: string;
  defaultOffsetMinutes: 15 | 60 | 1440;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  address: string;
  cityRegion: string;
  country: string;
  timezone: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappDigits: string;
  email: string;
  googleMapsDirectionsUrl: string;
  googleMapsEmbedUrl: string;
  /**
   * Optional HTTPS POST endpoint for the Subscribe form
   * (e.g., Formspree, Getform, Buttondown, ConvertKit).
   * When empty, visitors get an honest WhatsApp/Email fallback.
   */
  subscribeEndpoint: string;
  /**
   * Optional HTTPS POST endpoint for the Contact form.
   */
  contactEndpoint: string;
  live: LiveStreamConfig;
  notifications: NotificationsConfig;
  showPhotoReplaceLabels: boolean;
  socials: SocialLink[];
  headerNav: NavItem[];
  footerNav: NavItem[];
  designerCredit: string;
}

const FULL_ADDRESS =
  'No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria';

export const siteConfig: SiteConfig = {
  name: 'Victory House of Worship International',
  shortName: 'Victory House',
  address: FULL_ADDRESS,
  cityRegion: 'Ikom, Cross River State',
  country: 'Nigeria',
  timezone: 'Africa/Lagos',
  phoneDisplay: '+234 803 689 9774',
  phoneHref: 'tel:+2348036899774',
  whatsappDigits: '2348036899774',
  email: '',
  googleMapsDirectionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    FULL_ADDRESS,
  )}`,
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=No.+2+off+Abicco+Junction+by+Hunter+Ikom+Cross+River+State+Nigeria&output=embed',
  subscribeEndpoint: '',
  contactEndpoint: '',
  live: {
    youtubeChannelId: '[YOUTUBE CHANNEL ID - TO BE SUPPLIED]',
    manualOverrideVideoId: '',
    isLiveOverride: null,
    chatEnabled: false,
  },
  notifications: {
    enabled: true,
    pushProvider: '',
    pushAppId: '',
    titleTemplate: '[SERVICE NAME] starts in {minutes} minutes',
    bodyTemplate: 'Join us in person or watch live on our website.',
    whatsappChannelUrl: '[WHATSAPP CHANNEL LINK - TO BE SUPPLIED]',
    defaultOffsetMinutes: 60,
  },
  showPhotoReplaceLabels: false,
  socials: [],
  headerNav: [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Services', to: '/services' },
    { label: 'Sermons', to: '/sermons' },
    { label: 'Ministries', to: '/ministries' },
    { label: 'Events', to: '/events' },
    { label: 'Giving', to: '/giving' },
    { label: 'Contact', to: '/contact' },
  ],
  footerNav: [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about' },
    { label: 'Leadership', to: '/leadership' },
    { label: 'Services', to: '/services' },
    { label: 'Watch Live', to: '/live' },
    { label: 'Sermons', to: '/sermons' },
    { label: 'Events', to: '/events' },
    { label: 'Ministries', to: '/ministries' },
    { label: 'Giving', to: '/giving' },
    { label: 'Contact', to: '/contact' },
  ],
  designerCredit: 'Designed by Ebastech',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${siteConfig.whatsappDigits}?text=${encodeURIComponent(
    message,
  )}`;
}

export function buildMailtoUrl(subject: string, body: string): string | null {
  if (!siteConfig.email.trim()) return null;
  return `mailto:${encodeURIComponent(siteConfig.email.trim())}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

export function isPlaceholderValue(value: string): boolean {
  const trimmed = value.trim();
  return !trimmed || (trimmed.startsWith('[') && trimmed.endsWith(']'));
}

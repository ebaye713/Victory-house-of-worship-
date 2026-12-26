// REPLACE ALL DEMO VALUES WITH VERIFIED CHURCH INFORMATION.

export interface NavItem {
  label: string;
  sectionId: string;
}

export interface SocialLink {
  id: 'facebook' | 'instagram' | 'youtube' | 'x';
  label: string;
  url: string;
}

export interface LiveStreamConfig {
  /**
   * Leave empty until the official YouTube Channel ID ("UC...") is supplied.
   */
  youtubeChannelId: string;
  manualOverrideVideoId: string;
  isLiveOverride: null | boolean;
  chatEnabled: boolean;
}

export interface NotificationsConfig {
  enabled: boolean;
  pushProvider: '' | 'onesignal';
  pushAppId: string;
  titleTemplate: string;
  bodyTemplate: string;
  whatsappChannelUrl: string;
  defaultOffsetMinutes: 0 | 15 | 60;
}

export interface SiteConfig {
  /**
   * Displays a small dismissible "Demo content" ribbon while true.
   * Set to false once verified church details replace demo copy.
   */
  demoMode: boolean;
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
  subscribeEndpoint: string;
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
  demoMode: false,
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
    youtubeChannelId: '',
    manualOverrideVideoId: '',
    isLiveOverride: null,
    chatEnabled: false,
  },
  notifications: {
    enabled: true,
    pushProvider: '',
    pushAppId: '',
    titleTemplate: '{service} — {timing}',
    bodyTemplate: 'Join us in person in Ikom or watch live on our website.',
    whatsappChannelUrl: '',
    defaultOffsetMinutes: 15,
  },
  showPhotoReplaceLabels: false,
  socials: [],
  headerNav: [
    { label: 'Story', sectionId: 'story' },
    { label: 'Services', sectionId: 'services' },
    { label: 'Sermons', sectionId: 'sermons' },
    { label: 'Branches', sectionId: 'branches' },
    { label: 'Contact', sectionId: 'contact' },
  ],
  footerNav: [
    { label: 'Home', sectionId: 'hero' },
    { label: 'Watch Live', sectionId: 'live' },
    { label: 'Our Story', sectionId: 'story' },
    { label: 'Vision & Beliefs', sectionId: 'vision' },
    { label: 'Leadership', sectionId: 'leadership' },
    { label: 'Services & Calendar', sectionId: 'services' },
    { label: 'Sermons', sectionId: 'sermons' },
    { label: 'Branches', sectionId: 'branches' },
    { label: 'Ministries', sectionId: 'ministries' },
    { label: 'Giving', sectionId: 'giving' },
    { label: 'Contact', sectionId: 'contact' },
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

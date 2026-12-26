// REPLACE ALL [PLACEHOLDER] VALUES WITH VERIFIED CHURCH INFORMATION.
import type { ImageKey } from './images';

export interface ScriptureQuote {
  text: string;
  reference: string;
}

export const scriptures = {
  psalm100v4: {
    text: 'Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.',
    reference: 'Psalm 100:4 (KJV)',
  },
  psalm122v1: {
    text: 'I was glad when they said unto me, Let us go into the house of the Lord.',
    reference: 'Psalm 122:1 (KJV)',
  },
  hebrews10v25: {
    text: 'Not forsaking the assembling of ourselves together, as the manner of some is; but exhorting one another: and so much the more, as ye see the day approaching.',
    reference: 'Hebrews 10:25 (KJV)',
  },
  matthew11v28: {
    text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',
    reference: 'Matthew 11:28 (KJV)',
  },
  john1v5: {
    text: 'And the light shineth in darkness; and the darkness comprehended it not.',
    reference: 'John 1:5 (KJV)',
  },
  corinthians9v7: {
    text: 'Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.',
    reference: '2 Corinthians 9:7 (KJV)',
  },
} satisfies Record<string, ScriptureQuote>;

export interface ServiceScheduleItem {
  id: string;
  day: string;
  title: string;
  timePlaceholder: string;
  description: string;
  note: string;
  /**
   * Optional verified recurring schedule values for live windows, countdowns,
   * in-site alerts, and .ics calendar downloads.
   * Leave as null until real church service times are confirmed.
   * dayOfWeek: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
   * startTime24: "09:00" (24-hour HH:mm in church timezone Africa/Lagos)
   */
  dayOfWeek: number | null;
  startTime24: string | null;
  durationMinutes: number | null;
}

export const serviceSchedule: ServiceScheduleItem[] = [
  {
    id: 'sunday-worship',
    day: '[WORSHIP DAY - TO BE SUPPLIED]',
    title: '[MAIN WORSHIP SERVICE TITLE - TO BE SUPPLIED]',
    timePlaceholder: '[SERVICE TIME - TO BE SUPPLIED]',
    description:
      '[BRIEF DESCRIPTION OF MAIN WORSHIP GATHERING, TEACHING, AND FELLOWSHIP - TO BE SUPPLIED]',
    note: 'In-person at No. 2, off Abicco Junction, by Hunter, Ikom',
    dayOfWeek: null,
    startTime24: null,
    durationMinutes: null,
  },
  {
    id: 'midweek-service',
    day: '[MIDWEEK DAY - TO BE SUPPLIED]',
    title: '[MIDWEEK SERVICE / BIBLE STUDY - TO BE SUPPLIED]',
    timePlaceholder: '[SERVICE TIME - TO BE SUPPLIED]',
    description:
      '[BRIEF DESCRIPTION OF MIDWEEK WORD STUDY OR FELLOWSHIP - TO BE SUPPLIED]',
    note: 'Confirm schedule by calling +234 803 689 9774',
    dayOfWeek: null,
    startTime24: null,
    durationMinutes: null,
  },
  {
    id: 'prayer-gathering',
    day: '[PRAYER DAY - TO BE SUPPLIED]',
    title: '[PRAYER & INTERCESSION GATHERING - TO BE SUPPLIED]',
    timePlaceholder: '[SERVICE TIME - TO BE SUPPLIED]',
    description:
      '[BRIEF DESCRIPTION OF CORPORATE PRAYER GATHERING - TO BE SUPPLIED]',
    note: 'Open to members, visitors, and families',
    dayOfWeek: null,
    startTime24: null,
    durationMinutes: null,
  },
];

export interface LeadershipProfile {
  id: string;
  namePlaceholder: string;
  rolePlaceholder: string;
  bioPlaceholder: string;
  featured?: boolean;
  imageKey?: ImageKey;
}

// Temporary sample leader details added at user request — replace with verified church leaders before launch.
export const leadershipProfiles: LeadershipProfile[] = [
  {
    id: 'senior-pastor',
    namePlaceholder: 'Pastor Grace Okoi',
    rolePlaceholder: 'Senior Pastor',
    bioPlaceholder:
      'Sample profile: Leading Victory House of Worship International with a heart for prayer, discipleship, and welcoming families across Ikom and beyond. Replace with official biography.',
    featured: true,
    imageKey: 'leadMinisterPortrait',
  },
  {
    id: 'co-pastor',
    namePlaceholder: 'Pastor Daniel Etim',
    rolePlaceholder: 'Associate Pastor',
    bioPlaceholder:
      'Sample profile: Serving alongside the lead pastor in teaching, pastoral care, and equipping the congregation. Replace with official biography.',
    imageKey: 'sermonWord',
  },
  {
    id: 'elder-1',
    namePlaceholder: 'Elder Samuel Bassey',
    rolePlaceholder: 'Head of Elders & Outreach',
    bioPlaceholder:
      'Sample profile: Supporting leadership oversight, community outreach, and member welfare. Replace with official biography.',
  },
  {
    id: 'elder-2',
    namePlaceholder: 'Pastor Ruth Ndom',
    rolePlaceholder: 'Worship & Family Ministry',
    bioPlaceholder:
      'Sample profile: Guiding worship life, prayer teams, and family fellowship gatherings. Replace with official biography.',
  },
];

export interface BeliefItem {
  id: string;
  title: string;
  summary: string;
  scripturePlaceholder: string;
}

export const beliefsList: BeliefItem[] = [
  {
    id: 'scripture',
    title: '[STATEMENT ON SCRIPTURE - TO BE SUPPLIED]',
    summary:
      '[REPLACE WITH VICTORY HOUSE OF WORSHIP INTERNATIONAL CONFESSION REGARDING THE BIBLE]',
    scripturePlaceholder: '[SUPPORTING SCRIPTURE REFERENCE - TO BE SUPPLIED]',
  },
  {
    id: 'godhead',
    title: '[STATEMENT ON GOD - TO BE SUPPLIED]',
    summary:
      '[REPLACE WITH THE CHURCH’S APPROVED DOCTRINAL STATEMENT ON GOD, JESUS CHRIST, AND THE HOLY SPIRIT]',
    scripturePlaceholder: '[SUPPORTING SCRIPTURE REFERENCE - TO BE SUPPLIED]',
  },
  {
    id: 'salvation',
    title: '[STATEMENT ON SALVATION & GRACE - TO BE SUPPLIED]',
    summary:
      '[REPLACE WITH THE CHURCH’S APPROVED STATEMENT ON SALVATION, FAITH, AND NEW LIFE IN CHRIST]',
    scripturePlaceholder: '[SUPPORTING SCRIPTURE REFERENCE - TO BE SUPPLIED]',
  },
  {
    id: 'church-mission',
    title: '[STATEMENT ON THE CHURCH & ORDINANCES - TO BE SUPPLIED]',
    summary:
      '[REPLACE WITH THE CHURCH’S APPROVED STATEMENT ON WORSHIP, BAPTISM, COMMUNION, AND COMMUNITY]',
    scripturePlaceholder: '[SUPPORTING SCRIPTURE REFERENCE - TO BE SUPPLIED]',
  },
];

export interface ChurchMilestone {
  index: string;
  yearPlaceholder: string;
  title: string;
  detail: string;
}

export const historyMilestones: ChurchMilestone[] = [
  {
    index: '01',
    yearPlaceholder: '[FOUNDING YEAR]',
    title: '[FOUNDING STORY - TO BE SUPPLIED]',
    detail:
      '[HOW VICTORY HOUSE OF WORSHIP INTERNATIONAL BEGAN IN IKOM, CROSS RIVER STATE - TO BE SUPPLIED]',
  },
  {
    index: '02',
    yearPlaceholder: '[MILESTONE YEAR]',
    title: '[GROWTH & SANCTUARY MILESTONE - TO BE SUPPLIED]',
    detail: '[KEY CHAPTER IN THE CONGREGATION’S JOURNEY - TO BE SUPPLIED]',
  },
  {
    index: '03',
    yearPlaceholder: '[CURRENT SEASON]',
    title: '[CURRENT MANDATE & OUTREACH - TO BE SUPPLIED]',
    detail:
      '[HOW THE CHURCH CONTINUES TO SERVE IKOM, NIGERIA, AND INTERNATIONAL GUESTS - TO BE SUPPLIED]',
  },
];

export type SermonCategory = 'All' | 'Sunday Word' | 'Prayer' | 'Series';

export interface SermonItem {
  id: string;
  title: string;
  speaker: string;
  series: string;
  category: Exclude<SermonCategory, 'All'>;
  datePlaceholder: string;
  durationPlaceholder: string;
  scripturePlaceholder: string;
  summary: string;
  imageKey: ImageKey;
  /**
   * Supply a YouTube video ID (e.g., "dQw4w9WgXcQ") when available.
   * When empty, the modal honestly explains that video media is awaiting upload.
   */
  youtubeId: string;
  /**
   * Supply a direct MP3/M4A HTTPS audio URL when available.
   * When empty, the accessible audio player displays an honest awaiting-file state.
   */
  audioUrl: string;
}

export const sermonsCatalog: SermonItem[] = [
  {
    id: 'sermon-1',
    title: '[FEATURED SERMON TITLE - TO BE SUPPLIED]',
    speaker: '[PASTOR NAME]',
    series: '[SERMON SERIES - TO BE SUPPLIED]',
    category: 'Sunday Word',
    datePlaceholder: '[SERMON DATE - TO BE SUPPLIED]',
    durationPlaceholder: '[DURATION]',
    scripturePlaceholder: '[TEXT REFERENCE - TO BE SUPPLIED]',
    summary:
      '[BRIEF OVERVIEW OF THIS MESSAGE AND KEY TAKEAWAY FOR LISTENERS - TO BE SUPPLIED]',
    imageKey: 'sermonWord',
    youtubeId: '',
    audioUrl: '',
  },
  {
    id: 'sermon-2',
    title: '[SERMON TITLE - TO BE SUPPLIED]',
    speaker: '[SPEAKER NAME]',
    series: '[SERMON SERIES - TO BE SUPPLIED]',
    category: 'Series',
    datePlaceholder: '[SERMON DATE - TO BE SUPPLIED]',
    durationPlaceholder: '[DURATION]',
    scripturePlaceholder: '[TEXT REFERENCE - TO BE SUPPLIED]',
    summary: '[MESSAGE SUMMARY PLACEHOLDER - TO BE SUPPLIED BY MEDIA TEAM]',
    imageKey: 'heroSanctuary',
    youtubeId: '',
    audioUrl: '',
  },
  {
    id: 'sermon-3',
    title: '[PRAYER MESSAGE TITLE - TO BE SUPPLIED]',
    speaker: '[SPEAKER NAME]',
    series: '[PRAYER SERIES - TO BE SUPPLIED]',
    category: 'Prayer',
    datePlaceholder: '[SERMON DATE - TO BE SUPPLIED]',
    durationPlaceholder: '[DURATION]',
    scripturePlaceholder: '[TEXT REFERENCE - TO BE SUPPLIED]',
    summary: '[MESSAGE SUMMARY PLACEHOLDER - TO BE SUPPLIED BY MEDIA TEAM]',
    imageKey: 'eventsAuditorium',
    youtubeId: '',
    audioUrl: '',
  },
  {
    id: 'sermon-4',
    title: '[SUNDAY TEACHING TITLE - TO BE SUPPLIED]',
    speaker: '[SPEAKER NAME]',
    series: '[SERMON SERIES - TO BE SUPPLIED]',
    category: 'Sunday Word',
    datePlaceholder: '[SERMON DATE - TO BE SUPPLIED]',
    durationPlaceholder: '[DURATION]',
    scripturePlaceholder: '[TEXT REFERENCE - TO BE SUPPLIED]',
    summary: '[MESSAGE SUMMARY PLACEHOLDER - TO BE SUPPLIED BY MEDIA TEAM]',
    imageKey: 'aboutWorship',
    youtubeId: '',
    audioUrl: '',
  },
];

export type EventCategory = 'All' | 'Worship' | 'Conferences' | 'Outreach' | 'Youth';

export interface ChurchEventItem {
  id: string;
  title: string;
  category: Exclude<EventCategory, 'All'>;
  datePlaceholder: string;
  timePlaceholder: string;
  venue: string;
  description: string;
  imageKey: ImageKey;
}

export const eventsCatalog: ChurchEventItem[] = [
  {
    id: 'event-1',
    title: '[UPCOMING SPECIAL SERVICE OR PROGRAMME - TO BE SUPPLIED]',
    category: 'Worship',
    datePlaceholder: '[EVENT DATE - TO BE SUPPLIED]',
    timePlaceholder: '[EVENT TIME - TO BE SUPPLIED]',
    venue: 'No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State',
    description:
      '[SHARE DETAILS, GUEST MINISTERS, AND REGISTRATION NOTES FOR THIS GATHERING - TO BE SUPPLIED]',
    imageKey: 'heroSanctuary',
  },
  {
    id: 'event-2',
    title: '[CHURCH CONFERENCE OR CONVENTION - TO BE SUPPLIED]',
    category: 'Conferences',
    datePlaceholder: '[EVENT DATE - TO BE SUPPLIED]',
    timePlaceholder: '[EVENT TIME - TO BE SUPPLIED]',
    venue: 'Victory House Sanctuary, Ikom',
    description:
      '[PROGRAMME OVERVIEW AND WHO SHOULD ATTEND - TO BE SUPPLIED]',
    imageKey: 'eventsAuditorium',
  },
  {
    id: 'event-3',
    title: '[COMMUNITY OUTREACH PROGRAMME - TO BE SUPPLIED]',
    category: 'Outreach',
    datePlaceholder: '[EVENT DATE - TO BE SUPPLIED]',
    timePlaceholder: '[EVENT TIME - TO BE SUPPLIED]',
    venue: '[OUTREACH LOCATION - TO BE SUPPLIED]',
    description:
      '[DETAILS OF SERVICE AND COMMUNITY CARE INITIATIVE - TO BE SUPPLIED]',
    imageKey: 'communityWelcome',
  },
  {
    id: 'event-4',
    title: '[YOUTH GATHERING OR FELLOWSHIP - TO BE SUPPLIED]',
    category: 'Youth',
    datePlaceholder: '[EVENT DATE - TO BE SUPPLIED]',
    timePlaceholder: '[EVENT TIME - TO BE SUPPLIED]',
    venue: 'Victory House Sanctuary, Ikom',
    description:
      '[DETAILS FOR STUDENTS, YOUNG ADULTS, AND VISITORS - TO BE SUPPLIED]',
    imageKey: 'bassMinistry',
  },
];

export interface MinistryItem {
  id: 'youth' | 'children' | 'choir' | 'men' | 'women';
  index: string;
  name: string;
  headline: string;
  description: string;
  meetingTimePlaceholder: string;
  leaderPlaceholder: string;
  focusAreas: string[];
  imageKey: ImageKey;
}

export const ministriesList: MinistryItem[] = [
  {
    id: 'youth',
    index: '01',
    name: 'Youth Ministry',
    headline: '[YOUTH MINISTRY TAGLINE - TO BE SUPPLIED]',
    description:
      '[DESCRIPTION OF YOUTH FELLOWSHIP, MENTORSHIP, AND DISCIPLESHIP FOR STUDENTS AND YOUNG ADULTS - TO BE SUPPLIED]',
    meetingTimePlaceholder: '[MEETING TIME - TO BE SUPPLIED]',
    leaderPlaceholder: '[YOUTH LEADER NAME]',
    focusAreas: [
      '[FELLOWSHIP FOCUS - TO BE SUPPLIED]',
      '[DISCIPLESHIP / STUDY FOCUS - TO BE SUPPLIED]',
      '[OUTREACH OR CAMPUS FOCUS - TO BE SUPPLIED]',
    ],
    imageKey: 'communityWelcome',
  },
  {
    id: 'children',
    index: '02',
    name: 'Children’s Ministry',
    headline: '[CHILDREN’S MINISTRY TAGLINE - TO BE SUPPLIED]',
    description:
      '[DESCRIPTION OF AGE-APPROPRIATE BIBLE TEACHING, CARE, AND SAFETY PRACTICES FOR CHILDREN - TO BE SUPPLIED]',
    meetingTimePlaceholder: '[CLASS TIME - TO BE SUPPLIED]',
    leaderPlaceholder: '[CHILDREN’S COORDINATOR NAME]',
    focusAreas: [
      '[AGE GROUPS - TO BE SUPPLIED]',
      '[CHECK-IN / SAFETY DETAILS - TO BE SUPPLIED]',
      '[CURRICULUM OVERVIEW - TO BE SUPPLIED]',
    ],
    imageKey: 'aboutWorship',
  },
  {
    id: 'choir',
    index: '03',
    name: 'Choir & Worship Ministry',
    headline: '[CHOIR MINISTRY TAGLINE - TO BE SUPPLIED]',
    description:
      '[DESCRIPTION OF VOCAL, INSTRUMENTAL, AND WORSHIP MINISTRY SERVING CONGREGATIONAL GATHERINGS - TO BE SUPPLIED]',
    meetingTimePlaceholder: '[REHEARSAL TIME - TO BE SUPPLIED]',
    leaderPlaceholder: '[CHOIR DIRECTOR NAME]',
    focusAreas: [
      '[VOCAL & CHORAL REHEARSALS - TO BE SUPPLIED]',
      '[INSTRUMENTALISTS - TO BE SUPPLIED]',
      '[HOW TO AUDITION OR JOIN - TO BE SUPPLIED]',
    ],
    imageKey: 'saxophoneWorship',
  },
  {
    id: 'men',
    index: '04',
    name: 'Men’s Fellowship',
    headline: '[MEN’S FELLOWSHIP TAGLINE - TO BE SUPPLIED]',
    description:
      '[DESCRIPTION OF BROTHERHOOD, ACCOUNTABILITY, FAMILY STEWARDSHIP, AND SERVICE - TO BE SUPPLIED]',
    meetingTimePlaceholder: '[MEETING TIME - TO BE SUPPLIED]',
    leaderPlaceholder: '[MEN’S LEADER NAME]',
    focusAreas: [
      '[FELLOWSHIP GATHERINGS - TO BE SUPPLIED]',
      '[MENTORSHIP & PRAYER - TO BE SUPPLIED]',
      '[COMMUNITY SERVICE - TO BE SUPPLIED]',
    ],
    imageKey: 'sermonWord',
  },
  {
    id: 'women',
    index: '05',
    name: 'Women’s Fellowship',
    headline: '[WOMEN’S FELLOWSHIP TAGLINE - TO BE SUPPLIED]',
    description:
      '[DESCRIPTION OF PRAYER, ENCOURAGEMENT, STUDY, AND COMMUNITY CARE AMONG WOMEN - TO BE SUPPLIED]',
    meetingTimePlaceholder: '[MEETING TIME - TO BE SUPPLIED]',
    leaderPlaceholder: '[WOMEN’S LEADER NAME]',
    focusAreas: [
      '[PRAYER & STUDY - TO BE SUPPLIED]',
      '[FAMILY & CARE SUPPORT - TO BE SUPPLIED]',
      '[OUTREACH INITIATIVES - TO BE SUPPLIED]',
    ],
    imageKey: 'prayerMonochrome',
  },
];

export interface BankDetailField {
  id: string;
  label: string;
  valuePlaceholder: string;
  copyable: boolean;
}

export interface GivingChannel {
  id: string;
  title: string;
  subtitle: string;
  fields: BankDetailField[];
}

export const givingChannels: GivingChannel[] = [
  {
    id: 'local-ngn',
    title: 'Local Bank Transfer (NGN)',
    subtitle: 'For tithes, offerings, and seeds within Nigeria.',
    fields: [
      {
        id: 'ngn-bank',
        label: 'Bank Name',
        valuePlaceholder: '[BANK NAME - TO BE SUPPLIED]',
        copyable: true,
      },
      {
        id: 'ngn-account-name',
        label: 'Account Name',
        valuePlaceholder: '[ACCOUNT NAME - TO BE SUPPLIED]',
        copyable: true,
      },
      {
        id: 'ngn-account-number',
        label: 'Account Number',
        valuePlaceholder: '[ACCOUNT NUMBER - TO BE SUPPLIED]',
        copyable: true,
      },
    ],
  },
  {
    id: 'international-fx',
    title: 'International & Diaspora Giving',
    subtitle: 'For partners and guests giving from outside Nigeria.',
    fields: [
      {
        id: 'fx-bank',
        label: 'Bank / Platform',
        valuePlaceholder: '[DOMICILIARY BANK OR GIVING PLATFORM - TO BE SUPPLIED]',
        copyable: true,
      },
      {
        id: 'fx-account',
        label: 'Account / IBAN / Tag',
        valuePlaceholder: '[ACCOUNT NUMBER / SWIFT / GIVING LINK - TO BE SUPPLIED]',
        copyable: true,
      },
      {
        id: 'fx-reference',
        label: 'Transfer Reference',
        valuePlaceholder: '[REFERENCE NOTE E.G. TITHE / OFFERING / BUILDING]',
        copyable: true,
      },
    ],
  },
];

export const givingFaqs = [
  {
    id: 'faq-1',
    question: 'Why are account numbers shown as placeholders right now?',
    answer:
      'To protect our members and international guests from incorrect or outdated banking details, we never publish unverified account numbers. Verified details will be added here directly by church administration. In the meantime, please call or message +234 803 689 9774 to confirm giving details.',
  },
  {
    id: 'faq-2',
    question: 'Can I give in person during service?',
    answer:
      'Yes. In-person giving takes place during our regular gatherings at No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria.',
  },
  {
    id: 'faq-3',
    question: 'How can diaspora members confirm a transfer or request a receipt?',
    answer:
      'After completing a verified transfer, kindly reach out via WhatsApp or phone on +234 803 689 9774 with your transfer confirmation so the church finance desk can acknowledge receipt.',
  },
];

export const subscribeInterests = [
  { id: 'service-updates', label: 'Service updates' },
  { id: 'events', label: 'Events' },
  { id: 'sermons', label: 'Sermons' },
  { id: 'devotionals', label: 'Devotionals' },
  { id: 'announcements', label: 'Announcements' },
] as const;

export type SubscribeInterestId = (typeof subscribeInterests)[number]['id'];

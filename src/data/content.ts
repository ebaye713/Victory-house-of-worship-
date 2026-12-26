// Sample copy — update with official church details before public launch.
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
  numbers6v24: {
    text: 'The Lord bless thee, and keep thee: The Lord make his face shine upon thee, and be gracious unto thee: The Lord lift up his countenance upon thee, and give thee peace.',
    reference: 'Numbers 6:24-26 (KJV)',
  },
} satisfies Record<string, ScriptureQuote>;

export interface HeroSlide {
  id: string;
  eyebrow: string;
  lineOne: string;
  lineTwoPrefix: string;
  accentWord: string;
  caption: string;
  imageKey: ImageKey;
  kbVariant: 'zoom-in-left' | 'zoom-out-right' | 'pan-up' | 'zoom-in-right';
}

export const heroSlides: HeroSlide[] = [
  {
    id: 'sanctuary',
    eyebrow: 'Ikom · Cross River State · Nigeria',
    lineOne: 'A Sanctuary of',
    lineTwoPrefix: 'Faith &',
    accentWord: 'Victory',
    caption:
      'Gather with us in Ikom or join our worship broadcast directly inside this site from anywhere in the world.',
    imageKey: 'heroSanctuary',
    kbVariant: 'zoom-in-left',
  },
  {
    id: 'worship',
    eyebrow: 'Live Worship & The Word',
    lineOne: 'Hearts Lifted in',
    lineTwoPrefix: 'Reverent',
    accentWord: 'Worship',
    caption:
      'Experience heartfelt praise, grounded Scripture teaching, and warm fellowship for every generation.',
    imageKey: 'eventsAuditorium',
    kbVariant: 'zoom-out-right',
  },
  {
    id: 'prayer',
    eyebrow: 'House of Prayer',
    lineOne: 'Strength Found in',
    lineTwoPrefix: 'Quiet',
    accentWord: 'Prayer',
    caption:
      'Come as you are. Every service is a place of peace, renewal, and shared expectation before God.',
    imageKey: 'prayerMonochrome',
    kbVariant: 'pan-up',
  },
  {
    id: 'welcome',
    eyebrow: 'One Family · Local & Global',
    lineOne: 'Open Doors, A',
    lineTwoPrefix: 'Warm',
    accentWord: 'Welcome',
    caption:
      'Whether visiting Ikom for the first time or tuning in from the diaspora, you have a home here.',
    imageKey: 'saxophoneWorship',
    kbVariant: 'zoom-in-right',
  },
];

export interface ServiceScheduleItem {
  id: string;
  day: string;
  title: string;
  timePlaceholder: string;
  description: string;
  note: string;
  dayOfWeek: number | null;
  startTime24: string | null;
  durationMinutes: number | null;
}

export const serviceSchedule: ServiceScheduleItem[] = [
  {
    id: 'sunday-worship',
    day: 'Sundays',
    title: 'Main Worship Celebration',
    timePlaceholder: '9:00 AM WAT',
    description:
      'A joyful family gathering filled with uplifting worship, practical teaching from Scripture, and warm hospitality for guests.',
    note: 'In-person at No. 2, off Abicco Junction, by Hunter, Ikom',
    dayOfWeek: 0,
    startTime24: '09:00',
    durationMinutes: 120,
  },
  {
    id: 'midweek-service',
    day: 'Wednesdays',
    title: 'Midweek Word & Study',
    timePlaceholder: '5:30 PM WAT',
    description:
      'An encouraging midweek evening to open the Bible together, ask questions, and grow steadily in everyday faith.',
    note: 'For enquiries call +234 803 689 9774',
    dayOfWeek: 3,
    startTime24: '17:30',
    durationMinutes: 90,
  },
  {
    id: 'prayer-gathering',
    day: 'Fridays',
    title: 'Evening Prayer Gathering',
    timePlaceholder: '6:00 PM WAT',
    description:
      'A calm, focused time of shared prayer for families, our city, and neighbours near and far.',
    note: 'Open to members, visitors, and families',
    dayOfWeek: 5,
    startTime24: '18:00',
    durationMinutes: 75,
  },
];

export interface LeadershipProfile {
  id: string;
  namePlaceholder: string;
  rolePlaceholder: string;
  bioPlaceholder: string;
  quotePlaceholder: string;
  featured?: boolean;
  imageKey: ImageKey;
}

export const leadershipProfiles: LeadershipProfile[] = [
  {
    id: 'senior-pastor',
    namePlaceholder: 'Pastor Grace Okafor',
    rolePlaceholder: 'Senior Pastor',
    bioPlaceholder:
      'Serving with a deep heart for prayer, hospitality, and steady encouragement for families and visitors across Ikom.',
    quotePlaceholder:
      'Every guest who walks through our doors should feel genuinely seen, welcomed, and encouraged.',
    featured: true,
    imageKey: 'sermonWord',
  },
  {
    id: 'associate-pastor',
    namePlaceholder: 'Pastor Daniel Etim',
    rolePlaceholder: 'Associate Pastor',
    bioPlaceholder:
      'Supporting Bible teaching, midweek fellowships, and compassionate community care throughout the week.',
    quotePlaceholder:
      'Faith grows strongest when lived out together in kindness and honesty.',
    imageKey: 'aboutWorship',
  },
  {
    id: 'elder-oversight',
    namePlaceholder: 'Elder Samuel Bassey',
    rolePlaceholder: 'Outreach Coordinator',
    bioPlaceholder:
      'Helping coordinate local outreach initiatives, member welfare, and our welcoming sanctuary host teams.',
    quotePlaceholder:
      'A caring church shows its love well beyond Sunday morning.',
    imageKey: 'communityWelcome',
  },
  {
    id: 'worship-leader',
    namePlaceholder: 'Deaconess Ruth Ndom',
    rolePlaceholder: 'Worship & Family Lead',
    bioPlaceholder:
      'Nurturing the choir, instrumentalists, family fellowships, and weekly music rehearsals.',
    quotePlaceholder:
      'Worship creates space for weary hearts to find rest again.',
    imageKey: 'prayerPortrait',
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
    id: 'word-of-god',
    title: 'The Word of God',
    summary:
      "We believe the Bible is God's inspired Word and the foundation for Christian living.",
    scripturePlaceholder: '2 Timothy 3:16–17',
  },
  {
    id: 'salvation',
    title: 'Salvation Through Jesus Christ',
    summary: 'We believe salvation comes through faith in Jesus Christ.',
    scripturePlaceholder: 'John 3:16',
  },
  {
    id: 'power-of-prayer',
    title: 'The Power of Prayer',
    summary: 'We believe prayer is essential to our relationship with God.',
    scripturePlaceholder: 'Philippians 4:6–7',
  },
  {
    id: 'holy-spirit',
    title: 'The Holy Spirit',
    summary:
      'We believe in the presence and power of the Holy Spirit in the life of every believer.',
    scripturePlaceholder: 'Acts 1:8',
  },
  {
    id: 'love-and-fellowship',
    title: 'Love and Fellowship',
    summary:
      "We believe in demonstrating God's love and living together in unity.",
    scripturePlaceholder: 'John 13:34–35',
  },
  {
    id: 'return-of-christ',
    title: 'The Return of Christ',
    summary: 'We believe in the promised return of Jesus Christ.',
    scripturePlaceholder: 'John 14:3',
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
  youtubeId: string;
  audioUrl: string;
}

export const sermonsCatalog: SermonItem[] = [
  {
    id: 'sermon-1',
    title: 'Walking in Quiet Confidence',
    speaker: 'Pastor Grace Okafor',
    series: 'Foundations of Peace',
    category: 'Sunday Word',
    datePlaceholder: 'Sunday Message',
    durationPlaceholder: '42 min',
    scripturePlaceholder: 'Psalm 122:1',
    summary:
      'An encouraging message on choosing gratitude, calm trust, and joyful fellowship during busy seasons.',
    imageKey: 'sermonWord',
    youtubeId: '',
    audioUrl: '',
  },
  {
    id: 'sermon-2',
    title: 'Songs in the Night',
    speaker: 'Deaconess Ruth Ndom',
    series: 'Hearts of Worship',
    category: 'Series',
    datePlaceholder: 'Worship Series',
    durationPlaceholder: '38 min',
    scripturePlaceholder: 'Psalm 100:4',
    summary:
      'A gentle look at how thanksgiving shifts our outlook and brings fresh courage to the home.',
    imageKey: 'saxophoneWorship',
    youtubeId: '',
    audioUrl: '',
  },
  {
    id: 'sermon-3',
    title: 'Strength in Shared Prayer',
    speaker: 'Pastor Daniel Etim',
    series: 'House of Prayer',
    category: 'Prayer',
    datePlaceholder: 'Prayer Night',
    durationPlaceholder: '31 min',
    scripturePlaceholder: 'Matthew 11:28',
    summary:
      'A warm invitation to bring everyday burdens before God together with hope and expectation.',
    imageKey: 'choirMinistry',
    youtubeId: '',
    audioUrl: '',
  },
  {
    id: 'sermon-4',
    title: 'Light That Always Shines',
    speaker: 'Pastor Grace Okafor',
    series: 'Foundations of Peace',
    category: 'Sunday Word',
    datePlaceholder: 'Sunday Message',
    durationPlaceholder: '44 min',
    scripturePlaceholder: 'John 1:5',
    summary:
      'Practical encouragement on carrying kindness, patience, and steady light into work and family life.',
    imageKey: 'eventsAuditorium',
    youtubeId: '',
    audioUrl: '',
  },
];

export type EventCategory = 'All' | 'Worship' | 'Conferences' | 'Outreach' | 'Youth';

export interface ChurchEventItem {
  id: string;
  title: string;
  category: Exclude<EventCategory, 'All'>;
  monthLabel: string;
  dayLabel: string;
  datePlaceholder: string;
  timePlaceholder: string;
  isoStartDate: string | null;
  venue: string;
  description: string;
  imageKey: ImageKey;
}

export const eventsCatalog: ChurchEventItem[] = [
  {
    id: 'event-1',
    title: 'Evening of Worship & Praise',
    category: 'Worship',
    monthLabel: 'JAN',
    dayLabel: '24',
    datePlaceholder: 'Sunday, January 24',
    timePlaceholder: '5:00 PM WAT',
    isoStartDate: '2027-01-24T17:00:00+01:00',
    venue: 'No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State',
    description:
      'An open night of live worship, choir songs, and quiet prayer for families, friends, and visitors.',
    imageKey: 'heroSanctuary',
  },
  {
    id: 'event-2',
    title: 'Family & Faith Gathering',
    category: 'Conferences',
    monthLabel: 'FEB',
    dayLabel: '14',
    datePlaceholder: 'Sunday, February 14',
    timePlaceholder: '10:00 AM WAT',
    isoStartDate: '2027-02-14T10:00:00+01:00',
    venue: 'Victory House Sanctuary, Ikom',
    description:
      'A weekend morning of practical conversations on strengthening homes, friendships, and community life.',
    imageKey: 'eventsAuditorium',
  },
  {
    id: 'event-3',
    title: 'Community Care Morning',
    category: 'Outreach',
    monthLabel: 'MAR',
    dayLabel: '06',
    datePlaceholder: 'Saturday, March 6',
    timePlaceholder: '8:30 AM WAT',
    isoStartDate: '2027-03-06T08:30:00+01:00',
    venue: 'Ikom Community Grounds',
    description:
      'Volunteers come together to share food parcels, school supplies, and warm encouragement with neighbours.',
    imageKey: 'communityWelcome',
  },
  {
    id: 'event-4',
    title: 'Youth Connect Hangout',
    category: 'Youth',
    monthLabel: 'MAR',
    dayLabel: '20',
    datePlaceholder: 'Saturday, March 20',
    timePlaceholder: '3:00 PM WAT',
    isoStartDate: '2027-03-20T15:00:00+01:00',
    venue: 'Victory House Sanctuary, Ikom',
    description:
      'Music, open Q&A, mentoring circles, and fellowship designed for students and young adults.',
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
    headline: 'Friendship, purpose, and next-generation leadership',
    description:
      'A lively space where students and young adults ask honest questions, build lasting friendships, and discover ways to serve.',
    meetingTimePlaceholder: 'Saturdays · 4:00 PM',
    leaderPlaceholder: 'Chidi Eze',
    focusAreas: [
      'Monthly hangouts & creative nights',
      'Peer mentoring & study circles',
      'Local campus & neighbourhood care',
    ],
    imageKey: 'communityWelcome',
  },
  {
    id: 'children',
    index: '02',
    name: 'Children’s Ministry',
    headline: 'Joyful, safe learning for young hearts',
    description:
      'Age-appropriate Bible stories, crafts, and caring volunteers make Sundays a highlight for every child and parent.',
    meetingTimePlaceholder: 'Sundays · 9:00 AM',
    leaderPlaceholder: 'Amaka Obi',
    focusAreas: [
      'Nursery & primary age groups',
      'Checked-in, parent-verified safety',
      'Creative music, drama & storytelling',
    ],
    imageKey: 'aboutWorship',
  },
  {
    id: 'choir',
    index: '03',
    name: 'Choir & Worship',
    headline: 'Leading the sanctuary in heartfelt song',
    description:
      'Vocalists and instrumentalists dedicated to preparing reverent, joyful music that welcomes everyone to sing along.',
    meetingTimePlaceholder: 'Thursdays · 5:30 PM',
    leaderPlaceholder: 'Deaconess Ruth Ndom',
    focusAreas: [
      'Weekly vocal & band rehearsals',
      'Instrumental & sound production teams',
      'Open welcome for new singers',
    ],
    imageKey: 'saxophoneWorship',
  },
  {
    id: 'men',
    index: '04',
    name: 'Men’s Fellowship',
    headline: 'Brotherhood, steady character, and service',
    description:
      'Men encouraging one another to grow as supportive fathers, husbands, mentors, and reliable neighbours.',
    meetingTimePlaceholder: '1st Saturday · 8:00 AM',
    leaderPlaceholder: 'Elder Samuel Bassey',
    focusAreas: [
      'Breakfast fellowship & encouragement',
      'Practical mentoring across generations',
      'Hands-on community projects',
    ],
    imageKey: 'sermonWord',
  },
  {
    id: 'women',
    index: '05',
    name: 'Women’s Fellowship',
    headline: 'Warm sisterhood, prayer, and mutual care',
    description:
      'Women gathering to share life stories, pray for one another, and lend practical support to families and guests.',
    meetingTimePlaceholder: '2nd Saturday · 10:00 AM',
    leaderPlaceholder: 'Mrs. Ngozi Edet',
    focusAreas: [
      'Encouragement & prayer gatherings',
      'Hospitality & new-family care',
      'Community outreach drives',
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
    subtitle: 'Give directly to support worship, outreach, and ministry growth.',
    fields: [
      {
        id: 'ngn-bank',
        label: 'Bank Name',
        valuePlaceholder: 'First Heritage Bank',
        copyable: true,
      },
      {
        id: 'ngn-account-name',
        label: 'Account Name',
        valuePlaceholder: 'Victory House of Worship Int’l',
        copyable: true,
      },
      {
        id: 'ngn-account-number',
        label: 'Account Number',
        valuePlaceholder: '0000000000',
        copyable: true,
      },
    ],
  },
  {
    id: 'international-fx',
    title: 'International Giving',
    subtitle: 'Partner with us from anywhere in the world.',
    fields: [
      {
        id: 'fx-bank',
        label: 'Transfer Channel',
        valuePlaceholder: 'International Wire / Swift',
        copyable: true,
      },
      {
        id: 'fx-account',
        label: 'Account / SWIFT',
        valuePlaceholder: '0000000000',
        copyable: true,
      },
      {
        id: 'fx-reference',
        label: 'Transfer Reference',
        valuePlaceholder: 'VHWI-OFFERING',
        copyable: true,
      },
    ],
  },
];

export const givingFaqs = [
  {
    id: 'faq-1',
    question: 'How can members give?',
    answer:
      'Members and guests can give in person during regular gatherings at No. 2, off Abicco Junction, by Hunter, Ikom, or confirm official bank transfer details directly with our church office on +234 803 689 9774.',
  },
  {
    id: 'faq-2',
    question: 'Can people give from outside Nigeria?',
    answer:
      'Yes. International friends and diaspora members can support the ministry by reaching out to our church office via WhatsApp or phone on +234 803 689 9774 for verified international transfer instructions.',
  },
  {
    id: 'faq-3',
    question: 'Are there dedicated accounts for specific projects?',
    answer:
      'To direct your seed toward a specific outreach, sanctuary project, or ministry department, please include a reference or confirm the dedicated project account with our church office via WhatsApp.',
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

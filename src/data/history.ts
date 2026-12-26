// Sample copy — update with official church details before public launch.
import type { ImageKey } from './images';

export interface StoryChapter {
  index: string;
  label: string;
  heading: string;
  body: string;
  imageKey: ImageKey;
}

export interface TimelineMilestone {
  id: string;
  datePlaceholder: string;
  category: 'Founding' | 'First Service' | 'Milestone' | 'Branch' | 'Anniversary';
  title: string;
  summary: string;
}

export interface HistoryData {
  foundingYear: number | null;
  chapters: StoryChapter[];
  vision: string;
  mission: string;
  timeline: TimelineMilestone[];
}

export const historyData: HistoryData = {
  foundingYear: 2012,
  chapters: [
    {
      index: '01',
      label: 'How We Started',
      heading: 'A Vision to Spread the Gospel',
      body: 'Victory House of Worship International was established with a vision to spread the Gospel of Jesus Christ, raise believers in faith, and create an atmosphere where people can encounter God.',
      imageKey: 'prayerPortrait',
    },
    {
      index: '02',
      label: 'Our Growth',
      heading: 'Growing in Worship, Prayer & Word',
      body: "Over the years, the ministry has continued to grow through worship, prayer, teaching of God's Word, and fellowship. The church's journey includes its growth into a worship community serving people in Ikom and beyond.",
      imageKey: 'aboutWorship',
    },
    {
      index: '03',
      label: 'The Church Today',
      heading: 'Rooted in Faith, Love & the Word',
      body: 'Today, Victory House of Worship International remains committed to reaching lives, strengthening believers, spreading the Gospel, and building a community founded on faith, love, and the Word of God.',
      imageKey: 'eventsAuditorium',
    },
  ],
  vision:
    'To be a welcoming sanctuary of hope, worship, and renewal for Ikom, Cross River State, and the nations beyond.',
  mission:
    'To love God wholeheartedly, raise strong families through practical Scripture teaching, and serve our neighbours with grace and compassion.',
  timeline: [
    {
      id: 'founding',
      datePlaceholder: '2012',
      category: 'Founding',
      title: 'Fellowship Begins in Ikom',
      summary:
        'A small group of founding families gathered for weekly prayer, Scripture reading, and shared fellowship.',
    },
    {
      id: 'first-service',
      datePlaceholder: '2013',
      category: 'First Service',
      title: 'First Public Worship Gathering',
      summary:
        'Friends and neighbours filled the hall for our very first Sunday morning celebration of worship and the Word.',
    },
    {
      id: 'sanctuary-milestone',
      datePlaceholder: '2017',
      category: 'Milestone',
      title: 'Sanctuary Dedication',
      summary:
        'Moving into a larger, welcoming sanctuary off Abicco Junction built for worship, youth, and community care.',
    },
    {
      id: 'branch-opening',
      datePlaceholder: '2021',
      category: 'Branch',
      title: 'Regional Fellowships Expand',
      summary:
        'Sister fellowships opened in neighbouring towns, carrying the same spirit of warmth and prayer across Cross River State.',
    },
    {
      id: 'anniversary',
      datePlaceholder: '2026',
      category: 'Anniversary',
      title: 'Looking Ahead With Gratitude',
      summary:
        'Celebrating more than a decade of transformed lives, lasting friendships, answered prayers, and open doors.',
    },
  ],
};

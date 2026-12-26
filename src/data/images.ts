// REPLACE ALL [PLACEHOLDER] VALUES WITH VERIFIED CHURCH INFORMATION.
// All 11 entries below currently point to original photos uploaded by Victory House of Worship International.

export interface ImageAsset {
  src: string;
  alt: string;
  aspectRatio: '16/9' | '4/3' | '3/4' | '16/10';
  objectPosition?: string;
  replaceLabel: string;
  caption: string;
}

export type ImageKey =
  | 'heroSanctuary'
  | 'aboutWorship'
  | 'choirMinistry'
  | 'sermonWord'
  | 'communityWelcome'
  | 'eventsAuditorium'
  | 'prayerMonochrome'
  | 'saxophoneWorship'
  | 'bassMinistry'
  | 'prayerPortrait'
  | 'leadMinisterPortrait';

export const churchImages: Record<ImageKey, ImageAsset> = {
  heroSanctuary: {
    src: '/assets/aistudio/FB_IMG_1797678601056_c97bdac6.jpg',
    alt: 'Dramatic stage lights shining over the worship team and congregation at Victory House of Worship International',
    aspectRatio: '16/9',
    objectPosition: 'object-center',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Worship stage illuminated by sanctuary spotlights during live service',
  },
  eventsAuditorium: {
    src: '/assets/aistudio/FB_IMG_1797678661174_6e49c0ba.jpg',
    alt: 'Wide sanctuary view of the congregation praising with lifted hands at Victory House of Worship International',
    aspectRatio: '16/9',
    objectPosition: 'object-[center_35%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Full auditorium gathering in joyful praise and worship',
  },
  aboutWorship: {
    src: '/assets/aistudio/FB_IMG_1797678580806_52270bf9.jpg',
    alt: 'Worshippers dressed in white singing and lifting their hands in praise',
    aspectRatio: '4/3',
    objectPosition: 'object-top',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Congregational worship filled with unity and reverence',
  },
  prayerMonochrome: {
    src: '/assets/aistudio/FB_IMG_1797678593547_3ad39e16.jpg',
    alt: 'Monochrome portrait of worshippers praying silently toward the sanctuary light',
    aspectRatio: '4/3',
    objectPosition: 'object-[center_30%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Moments of quiet prayer and devotion',
  },
  saxophoneWorship: {
    src: '/assets/aistudio/FB_IMG_1797678626945_e44245cd.jpg',
    alt: 'Saxophonist ministering live under warm sanctuary lighting',
    aspectRatio: '4/3',
    objectPosition: 'object-[center_20%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Live instrumental worship leading the house',
  },
  choirMinistry: {
    src: '/assets/aistudio/FB_IMG_1797678578489_23e126de.jpg',
    alt: 'Drummer playing live behind cymbals during worship service',
    aspectRatio: '4/3',
    objectPosition: 'object-[center_25%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Worship band and percussion ministry in session',
  },
  bassMinistry: {
    src: '/assets/aistudio/FB_IMG_1797678584384_f79117f8.jpg',
    alt: 'Bass guitarist playing live with headphones on the sanctuary stage',
    aspectRatio: '4/3',
    objectPosition: 'object-[center_22%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Musicians serving during praise and worship',
  },
  communityWelcome: {
    src: '/assets/aistudio/FB_IMG_1797678519209_c2a671d9.jpg',
    alt: 'Congregation seated and listening attentively during a service in Ikom',
    aspectRatio: '4/3',
    objectPosition: 'object-[center_25%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Members and guests gathered together during service',
  },
  prayerPortrait: {
    src: '/assets/aistudio/FB_IMG_1797678569977_97a84855.jpg',
    alt: 'Worshipper bowing in heartfelt prayer with open hands under warm light',
    aspectRatio: '3/4',
    objectPosition: 'object-[center_22%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'A quiet moment of surrender and prayer',
  },
  leadMinisterPortrait: {
    src: '/assets/aistudio/FB_IMG_1797678554248_29dba232.jpg',
    alt: 'Minister speaking into a microphone on stage during a gathering',
    aspectRatio: '3/4',
    objectPosition: 'object-[center_18%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Ministry and exhortation on stage',
  },
  sermonWord: {
    src: '/assets/aistudio/FB_IMG_1797678539298_8e7edede.jpg',
    alt: 'Minister praying over an open Bible at a clear lectern under stage lights',
    aspectRatio: '3/4',
    objectPosition: 'object-[center_18%]',
    replaceLabel: 'VICTORY HOUSE PHOTO',
    caption: 'Teaching and prayer over the Word of God',
  },
};

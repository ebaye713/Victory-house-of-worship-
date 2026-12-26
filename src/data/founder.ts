// Sample copy — update with official church details before public launch.
import type { ImageKey } from './images';

export interface FounderProfile {
  name: string;
  title: string;
  shortBio: string;
  pullQuote: string;
  imageKey: ImageKey;
}

export const founderAndSeniorPastorAreSame = false;

export const founderProfile: FounderProfile = {
  name: 'Rev. Michael Adeyemi',
  title: 'Founder & Presiding Minister',
  shortBio:
    'Guided by a heartfelt passion to see families find rest, encouragement, and belonging, Rev. Adeyemi laid the foundation for a church rooted in warm hospitality, sincere worship, and steady prayer in Ikom.',
  pullQuote:
    'A church is never just a building — it is a table where everyone is invited to pull up a chair.',
  imageKey: 'leadMinisterPortrait',
};

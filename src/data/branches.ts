// Sample copy — update with official church details before public launch.
import type { ImageKey } from './images';

export interface ChurchBranch {
  id: string;
  name: string;
  isMain?: boolean;
  townCity: string;
  address: string;
  pastorInCharge: string;
  serviceTimes: string;
  phone: string;
  description: string;
  imageKey: ImageKey;
}

export const branchesData: ChurchBranch[] = [
  {
    id: 'main-ikom',
    name: 'Victory House of Worship International — Main Church',
    isMain: true,
    townCity: 'Ikom',
    address: 'No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria',
    pastorInCharge: 'Pastor Grace Okafor',
    serviceTimes: 'Sundays 9:00 AM · Wednesdays 5:30 PM',
    phone: '+234 803 689 9774',
    description:
      'Our headquarters and main sanctuary in Ikom, Cross River State. All visitors, families, and diaspora guests are warmly welcome to worship with us in person or online.',
    imageKey: 'eventsAuditorium',
  },
  {
    id: 'branch-calabar',
    name: 'Victory House — Calabar Fellowship',
    townCity: 'Calabar',
    address: 'Marian Road Corridor, Calabar, Cross River State',
    pastorInCharge: 'Pastor Joseph Okon',
    serviceTimes: 'Sundays 9:30 AM · Wednesdays 5:30 PM',
    phone: '+234 803 689 9774',
    description:
      'A growing sister fellowship serving families, professionals, and students across Calabar with joyful Sunday worship and midweek prayer.',
    imageKey: 'communityWelcome',
  },
  {
    id: 'branch-ogoja',
    name: 'Victory House — Ogoja Fellowship',
    townCity: 'Ogoja',
    address: 'Igoli Central, Ogoja, Cross River State',
    pastorInCharge: 'Pastor Esther Udo',
    serviceTimes: 'Sundays 9:00 AM',
    phone: '+234 803 689 9774',
    description:
      'A welcoming northern fellowship community dedicated to heartfelt worship, practical Bible teaching, and care for neighbouring towns.',
    imageKey: 'aboutWorship',
  },
];

export function buildBranchDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function isVerifiedBranchAddress(address: string): boolean {
  const trimmed = address.trim();
  return Boolean(trimmed) && !trimmed.startsWith('[');
}

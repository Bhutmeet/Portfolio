import { Chapter } from './chapter.model';

export const ABOUT_CHAPTERS: readonly Chapter[] = [
  {
    num: '01',
    title: 'I picked computers at 12.',
    lead: 'In a small village in Porbandar district, Gujarat.',
    more: 'I loved being around technology, and the choice has felt right ever since.',
    color: '#9B87F5',
    numColor: 'color-mix(in srgb, #9B87F5 55%, var(--color-ink))',
  },
  {
    num: '02',
    title: 'I studied them for four years.',
    lead: 'A B.Tech in Computer Science and Engineering at Parul University, <span class="whitespace-nowrap">2019–2023</span>, with an internship at Tridhya Tech in my final year.',
    color: '#2BB3A3',
    numColor: 'color-mix(in srgb, #2BB3A3 55%, var(--color-ink))',
  },
  {
    num: '03',
    title: 'I’ve built with them for 3.5.',
    lead: 'Angular first, then React and Node.js, from the database to the screen.',
    color: '#E8694A',
    numColor: 'color-mix(in srgb, #E8694A 55%, var(--color-ink))',
  },
  {
    num: '04',
    title: 'I still ask how they work.',
    lead: 'Business logic most of all. After work the same curiosity goes to geopolitics, ancient civilizations and <em>Dune</em>.',
    more: 'I’m quiet at first, but not about those.',
    color: '#F2C230',
    numColor: 'color-mix(in srgb, #F2C230 40%, var(--color-ink))',
  },
];

/** Which small piece of interface a chip is drawn as. */
export type ChipKind = 'switch' | 'status' | 'counter' | 'meter';

/** `r0` and `r1` are the tilt in degrees at the start and end of the flight. */
export interface HeroChip {
  label: string;
  kind: ChipKind;
  bg: string;
  fg: string;
  r0: number;
  r1: number;
}

/** The four hero chips that fly into slots around the About photo. */
export const HERO_CHIPS: readonly HeroChip[] = [
  { label: 'Angular', kind: 'switch', bg: '#9B87F5', fg: '#1B1915', r0: -9, r1: -6 },
  { label: 'Node.js', kind: 'status', bg: '#2BB3A3', fg: '#1B1915', r0: 7, r1: 5 },
  { label: 'React', kind: 'counter', bg: '#F2C230', fg: '#1B1915', r0: -5, r1: -4 },
  { label: '3.5 years experience', kind: 'meter', bg: '#1B1915', fg: '#FBF8F2', r0: 6, r1: -3 },
];

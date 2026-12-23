import { Chapter } from './chapter.model';

export const ABOUT_CHAPTERS: readonly Chapter[] = [
  {
    num: '01',
    title: 'A village in Porbandar',
    lead: 'I grew up in a small village in Porbandar district, in Gujarat’s Saurashtra region, and went to primary school there.',
    more: 'I was 12 when I picked computer science. I loved being around technology, and it felt like the right choice from the start.',
    color: '#9B87F5',
    numColor: 'color-mix(in srgb, #9B87F5 55%, var(--color-ink))',
  },
  {
    num: '02',
    title: 'Leaving home',
    lead: 'I moved to a nearby town for higher secondary, then left for college: a B.Tech in Computer Science and Engineering at Parul University, <span class="whitespace-nowrap">2019–2023</span>.',
    more: 'An internship at Tridhya Tech brought me to Ahmedabad, and I’ve been building here ever since.',
    color: '#2BB3A3',
    numColor: 'color-mix(in srgb, #2BB3A3 55%, var(--color-ink))',
  },
  {
    num: '03',
    title: 'Why I build',
    lead: 'I like making sites, designing interfaces and building software. Most of all I like working out how things work: the business logic, and problems I haven’t solved before.',
    more: 'The technology we build with still fascinates me.',
    color: '#E8694A',
    numColor: 'color-mix(in srgb, #E8694A 55%, var(--color-ink))',
  },
  {
    num: '04',
    title: 'Off the clock',
    lead: 'I read a lot about geopolitics, Indian politics most of all: maps, political systems, how countries are run, which economies are doing well and how history shaped the world we live in. Ancient civilizations are a favourite.',
    more: 'Evenings go to sci-fi and military thrillers like <em>Foundation</em> and the <em>Dune</em> films, and I still play Clash of Clans. I’m quiet when we first meet. Give it a conversation or two and I won’t stop talking.',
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

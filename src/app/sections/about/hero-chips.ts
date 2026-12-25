/** `r0` and `r1` are the tilt in degrees at the start and end of the flight. */
export interface HeroChip {
  label: string;
  bg: string;
  fg: string;
  r0: number;
  r1: number;
}

/** The four hero chips that fly into slots around the About photo. */
export const HERO_CHIPS: readonly HeroChip[] = [
  { label: 'Angular', bg: '#9B87F5', fg: '#1B1915', r0: -9, r1: -6 },
  { label: 'Node.js', bg: '#2BB3A3', fg: '#1B1915', r0: 7, r1: 5 },
  { label: 'React', bg: '#F2C230', fg: '#1B1915', r0: -5, r1: -4 },
  { label: '3.5 years experience', bg: '#1B1915', fg: '#FBF8F2', r0: 6, r1: -3 },
];

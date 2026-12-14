/** Contact details used across the page. */
export const SITE = {
  name: 'Meet Bhut',
  email: 'msbhut2722@gmail.com',
  linkedin: 'https://www.linkedin.com/in/meet-bhut-/',
  timeZone: 'Asia/Kolkata',
} as const;

/** Header and menu links, in page order. */
export const SECTION_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#stack', label: 'Stack' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
] as const;

interface StackGroup {
  heading: string;
  /** The main technology, largest, with a colour dot. */
  primary: { name: string; color: string };
  /** What it is most often paired with. */
  also: string;
  /** Smaller pills. */
  more: string[];
  moreLabel: string;
}

/** Core technologies only; the lists below have the rest. */
export const MARQUEE: readonly string[] = [
  'Angular',
  'Node.js',
  'TypeScript',
  'React',
  'RxJS',
  'Express',
  'PostgreSQL',
  'MongoDB',
];

export const STACK_GROUPS: readonly StackGroup[] = [
  {
    heading: 'Frontend',
    primary: { name: 'Angular', color: '#9B87F5' },
    also: 'and React',
    more: [
      'TypeScript',
      'JavaScript',
      'RxJS',
      'Angular Signals',
      'NgRx',
      'Redux',
      'HTML5',
      'CSS3',
      'SCSS',
      'Tailwind CSS',
      'Bootstrap',
      'Angular Material',
      'SSR',
      'Service Workers',
    ],
    moreLabel: 'More frontend tools',
  },
  {
    heading: 'Backend',
    primary: { name: 'Node.js', color: '#2BB3A3' },
    also: 'with PostgreSQL and MongoDB',
    more: ['Express', 'REST APIs', 'Zod', 'TypeORM', 'Liquibase', 'Stripe', 'Twilio', 'AWS S3'],
    moreLabel: 'More backend tools',
  },
];

export const DAY_TO_DAY: readonly { title: string; body: string }[] = [
  { title: 'Performance', body: 'Datadog RUM, Lighthouse, lazy loading' },
  { title: 'Responsive design', body: 'Layouts that work on phone, tablet and desktop' },
  { title: 'Testing', body: 'Unit tests with Jasmine and Karma' },
  {
    title: 'Tools',
    body: 'Git, Jira, Postman, Chrome DevTools, ESLint, Figma, Cursor, Claude Code',
  },
];

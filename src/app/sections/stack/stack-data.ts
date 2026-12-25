interface StackGroup {
  heading: string;
  /** Large entries with a colour dot. */
  primary: { name: string; color: string }[];
  /** Smaller pills. */
  more: string[];
  moreLabel: string;
}

export const MARQUEE_TOP: readonly string[] = [
  'Angular',
  'TypeScript',
  'JavaScript',
  'RxJS',
  'Angular Signals',
  'React',
  'Redux',
  'Tailwind CSS',
  'SCSS',
  'Bootstrap',
  'Angular Material',
  'SSR',
  'Service Workers',
  'i18n',
];

export const MARQUEE_BOTTOM: readonly string[] = [
  'Node.js',
  'Express',
  'PostgreSQL',
  'MongoDB',
  'TypeORM',
  'Liquibase',
  'Zod',
  'Stripe',
  'Twilio',
  'AWS S3',
  'Datadog RUM',
  'Lighthouse',
  'Jasmine and Karma',
  'Git',
  'Chrome DevTools',
  'Figma',
  'Cursor',
  'Claude Code',
];

export const STACK_GROUPS: readonly StackGroup[] = [
  {
    heading: 'Frontend',
    primary: [
      { name: 'Angular', color: '#9B87F5' },
      { name: 'React', color: '#2BB3A3' },
    ],
    more: [
      'TypeScript',
      'JavaScript',
      'RxJS',
      'Angular Signals',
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
    primary: [{ name: 'Node.js', color: '#E8694A' }],
    more: [
      'Express',
      'REST APIs',
      'Zod',
      'PostgreSQL',
      'MongoDB',
      'TypeORM',
      'Liquibase',
      'Stripe',
      'Twilio',
      'AWS S3',
    ],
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

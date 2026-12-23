import { Role } from './role.model';

export const ROLES: readonly Role[] = [
  {
    company: 'Snapfix',
    role: 'Software Engineer',
    dates: 'Jul 2025 – Present',
    markerColor: '#9B87F5',
    markerRadius: '50%',
    points: [
      'Cut p75 load time 43% on the planner (6.6s to 3.8s) and 22% on task details (4.0s to 3.1s) by finding bottlenecks with Datadog RUM, parallelizing API calls, deferring startup work and lazy loading routes.',
      'Developed an Angular translation layer that lets 2,200+ users across 677 accounts read user content in their own language, batching up to 30 strings per request and caching in IndexedDB.',
      'Built the Angular frontend for an LLM-powered AI agent that creates bulk tasks and cites documents, streaming its reasoning steps and questions over Server-Sent Events.',
      'Built a housekeeping timeline board used by 139 staff across 44 hotel properties in 9 countries, with drag and drop, bulk reassignment and background refresh.',
      'Reached 86% line coverage on checklist completion and scoring logic by writing 320+ Jasmine and Karma unit tests.',
      'Introduced Tailwind CSS to a 400+ component Angular app and co-led its migration, which cut component SCSS 56% project-wide. I converted 211 templates.',
    ],
  },
  {
    company: 'Seaflux Technologies',
    role: 'Software Engineer',
    dates: 'Aug 2024 – Jul 2025',
    markerColor: '#E8694A',
    markerRadius: '3px',
    points: [
      'Led the redesign of a legacy Node.js and MongoDB backend, splitting 300–400 endpoints from 5 controllers into feature modules with role-based auth and Zod validation.',
      'Upgraded the same backend from Node.js 12 to 18, added S3 presigned URLs so files upload directly to storage, and integrated Twilio for SMS and email notifications.',
      'Developed a full-stack module that moved tax deducted at source (TDS) tracking for finance and HR off spreadsheets, using PostgreSQL, Liquibase, Node.js APIs and a React table with filtered Excel export.',
      'Built pages and fixed critical bugs on a large Angular real estate listing site, and proposed the RxJS design that solved two-way sync between search filters and filter chips.',
      'Automated sitemap updates for the company website with a Node.js job that regenerates them in S3 whenever content changes, ending manual edits.',
    ],
  },
  {
    company: 'Seaflux Technologies',
    role: 'Junior Software Engineer',
    dates: 'Aug 2023 – Jul 2024',
    markerColor: '#F2C230',
    markerRadius: '3px',
    points: [
      'Delivered a job openings feature end to end, from PostgreSQL tables and Node.js APIs to React admin screens, so roles posted by HR appear automatically on the company’s Angular website.',
      'Built the React frontend for an encrypted internal password manager, using per-user RSA keys and per-folder AES keys so the server never stores readable secrets.',
      'Created a 4-step quotation form with 120+ fields in Angular Material for a construction asset-management SaaS platform, with role-based access to individual steps.',
      'Redesigned the main menu, home banner, blog and case-study pages of the company website in Angular with SSR, Bootstrap and scroll-driven animations.',
      'Built a Node.js, TypeORM and PostgreSQL backend for a subscription blog platform, with Stripe payments confirmed by webhooks and a server-side paywall.',
    ],
  },
  {
    company: 'Tridhya Tech',
    role: 'Software Engineer Trainee',
    dates: 'Nov 2022 – May 2023',
    markerColor: '#2BB3A3',
    markerRadius: '999px',
    points: [
      'Built Angular features with TypeScript, RxJS and Angular Material, and integrated REST APIs.',
    ],
  },
];

export const EDUCATION =
  'B.Tech in Computer Science and Engineering, Parul University, Vadodara, 2019–2023';

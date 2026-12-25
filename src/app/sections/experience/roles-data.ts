import { Employer } from './role.model';

/** The strongest three or four points per title. The resume PDF has the rest. */
export const EMPLOYERS: readonly Employer[] = [
  {
    company: 'Snapfix',
    markerRadius: '50%',
    positions: [
      {
        role: 'Software Engineer',
        dates: 'Jul 2025 – Present',
        color: '#9B87F5',
        points: [
          'Cut p75 load time 43% on the planner (6.6s to 3.8s) and 22% on task details (4.0s to 3.1s) by finding bottlenecks with Datadog RUM, parallelizing API calls, deferring startup work and lazy loading routes.',
          'Built a housekeeping timeline board used by 139 staff across 44 hotel properties in 9 countries, with drag and drop, bulk reassignment and background refresh.',
          'Built the Angular frontend for an LLM-powered AI agent that creates bulk tasks and cites documents, streaming its reasoning steps and questions over Server-Sent Events.',
          'Developed an Angular translation layer that lets 2,200+ users across 677 accounts read user content in their own language, batching up to 30 strings per request and caching in IndexedDB.',
        ],
      },
    ],
  },
  {
    company: 'Seaflux Technologies',
    markerRadius: '3px',
    positions: [
      {
        role: 'Software Engineer',
        dates: 'Aug 2024 – Jul 2025',
        color: '#E8694A',
        points: [
          'Led the redesign of a legacy Node.js and MongoDB backend, splitting 300–400 endpoints from 5 controllers into feature modules with role-based auth and Zod validation.',
          'Upgraded the same backend from Node.js 12 to 18, added S3 presigned URLs so files upload directly to storage, and integrated Twilio for SMS and email notifications.',
          'Developed a full-stack module that moved tax deducted at source (TDS) tracking for finance and HR off spreadsheets, using PostgreSQL, Liquibase, Node.js APIs and a React table with filtered Excel export.',
          'Built pages and fixed critical bugs on a large Angular real estate listing site, and proposed the RxJS design that solved two-way sync between search filters and filter chips.',
        ],
      },
      {
        role: 'Junior Software Engineer',
        dates: 'Aug 2023 – Jul 2024',
        color: '#F2C230',
        points: [
          'Delivered a job openings feature end to end, from PostgreSQL tables and Node.js APIs to React admin screens, so roles posted by HR appear automatically on the company’s Angular website.',
          'Built the React frontend for an encrypted internal password manager, using per-user RSA keys and per-folder AES keys so the server never stores readable secrets.',
          'Created a 4-step quotation form with 120+ fields in Angular Material for a construction asset-management SaaS platform, with role-based access to individual steps.',
        ],
      },
    ],
  },
  {
    company: 'Tridhya Tech',
    markerRadius: '999px',
    positions: [
      {
        role: 'Software Engineer Trainee',
        dates: 'Nov 2022 – May 2023',
        color: '#2BB3A3',
        points: [
          'Built Angular features with TypeScript, RxJS and Angular Material, and integrated REST APIs.',
        ],
      },
    ],
  },
];

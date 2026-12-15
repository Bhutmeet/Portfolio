import { Role } from './role.model';

export const ROLES: readonly Role[] = [
  {
    company: 'Snapfix',
    role: 'Software Engineer',
    dates: 'Jul 2025 – Present',
    markerColor: '#9B87F5',
    markerRadius: '50%',
    points: [
      'Own the frontend architecture and features of several Angular apps for Snapfix’s hotel operations platform, in a two-person team.',
      'Integrated Datadog RUM and used its data to cut load time by about one second on key pages.',
      'Made checklist workflows about 30% faster with virtual scrolling for large datasets.',
      'Cut chat latency by moving Firebase Realtime DB calls into the injection context, so they stopped triggering extra change detection.',
      'Built the Housekeeping dashboard for 300–500 daily tasks, with drag and drop, background refresh and a timeline view.',
      'Led the Tailwind CSS migration across about 300 components, taking most custom CSS from 100–200 lines to almost none.',
      'Work out API requirements with our backend developer and fix integration issues the same day. I also write unit tests for core business logic.',
    ],
  },
  {
    company: 'Seaflux Technologies',
    role: 'Software Engineer',
    dates: 'Aug 2023 – Jul 2025',
    markerColor: '#E8694A',
    markerRadius: '3px',
    points: [
      'Built and maintained production Angular apps: features, reusable components and validated forms.',
      'Refactored a legacy Node.js and MongoDB backend into feature modules: about 300 REST endpoints restructured, with Zod validation and S3 presigned-URL uploads.',
      'Built the TDS (tax deducted at source) module for Pulse, the company’s internal project management system: a salary-based calculation API and a React, Redux and TypeScript UI.',
      'Designed new PostgreSQL tables for Pulse’s microservice backend and shipped them with Liquibase scripts.',
      'Kept the Angular marketing site on SSR and service workers, which improved its SEO and Lighthouse scores.',
    ],
  },
  {
    company: 'Tridhya Tech',
    role: 'Software Engineer Trainee',
    dates: 'Nov 2022 – May 2023',
    markerColor: '#2BB3A3',
    markerRadius: '999px',
    points: [
      'Contributed Angular features using TypeScript, RxJS, the Angular CLI and Angular Material.',
      'Integrated REST APIs into the frontend.',
    ],
  },
];

export const EDUCATION =
  'B.Tech in Computer Science and Engineering, Parul University, Vadodara, 2019–2023';

import { Project } from './project.model';

/**
 * Real side projects go here, one object each. While this list is empty the
 * sample cards below are shown.
 *
 * Example:
 * { name: 'Project name', year: '2026', status: 'Live', summary: 'What it does and why you built it.',
 *   tags: ['Angular', 'Signals'], live: 'https://…', code: 'https://github.com/…',
 *   image: '', imageAlt: '', color: '#9B87F5', shape: 'circle' }
 */
export const PROJECTS: readonly Project[] = [];

export const SAMPLE_PROJECTS: readonly Project[] = [
  {
    name: '[Project name]',
    year: '[Year]',
    status: 'Coming soon',
    summary: '[One or two lines on what it does and why you built it.]',
    tags: ['[Tech]', '[Tech]', '[Tech]'],
    live: '',
    code: '',
    image: '',
    imageAlt: '',
    color: '#9B87F5',
    shape: 'circle',
  },
  {
    name: '[Project name]',
    year: '[Year]',
    status: 'Coming soon',
    summary: '[One or two lines on what it does and why you built it.]',
    tags: ['[Tech]', '[Tech]'],
    live: '',
    code: '',
    image: '',
    imageAlt: '',
    color: '#2BB3A3',
    shape: 'diamond',
  },
  {
    name: '[Project name]',
    year: '[Year]',
    status: 'Coming soon',
    summary: '[One or two lines on what it does and why you built it.]',
    tags: ['[Tech]', '[Tech]', '[Tech]'],
    live: '',
    code: '',
    image: '',
    imageAlt: '',
    color: '#E8694A',
    shape: 'pill',
  },
];

/** The list the page shows. */
export const VISIBLE_PROJECTS: readonly Project[] = PROJECTS.length ? PROJECTS : SAMPLE_PROJECTS;

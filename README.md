<h1 align="center">Meet Bhut | Developer Portfolio</h1>

<p align="center">
  Personal portfolio of a full-stack software engineer, showcasing professional experience, technical expertise and an approach to building reliable, user-focused web applications.
</p>

<p align="center">
  <a href="https://portfolio-ten-livid-gvvg045oia.vercel.app/"><strong>View live portfolio</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Angular-22-DD0031?style=flat-square&logo=angular" alt="Angular 22" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Express-5-333333?style=flat-square&logo=express" alt="Express 5" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Deployed on Vercel" />
</p>

---

## Overview

This single-page portfolio is designed to showcase my professional journey, engineering experience and technical skills. Beyond its visual presentation, the project reflects how I approach application architecture, performance, accessibility, testing and maintainability.

The site is built with Angular 22 and prerendered at build time. An Express server serves the application and provides a contact API, which delivers messages through [Resend](https://resend.com).

### Project highlights

- **Performance:** build-time prerendering, deferred sections and incremental hydration.
- **User experience:** responsive layouts, interactive animations and light/dark themes.
- **Accessibility:** reduced-motion support, keyboard navigation and automated accessibility checks.
- **Backend:** an Express contact API with Zod validation, rate limiting, origin checks and email delivery through Resend.
- **Quality:** unit tests with Vitest, desktop and mobile browser tests with Playwright, axe accessibility checks, ESLint and Prettier.

## Contents

- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Editing content](#editing-content)
- [Deployment](#deployment)

## Getting started

### Prerequisites

Use Node.js 22.22+ or 24.15+ (as supported by Angular 22).

### Installation

```bash
npm install
cp .env.example .env   # then fill it in (see below)
npm start              # http://localhost:4200
```

The site works without `.env`. If the variables are missing, the contact form falls back to opening the visitor's email app.

## Environment variables

Set these in `.env` locally, and in the host's settings when deployed. Never commit `.env`.

| Variable          | What it does                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`  | Resend key with sending access. Without it, the contact API answers 503.                  |
| `CONTACT_TO`      | Where notes arrive. With Resend's test sender, this must be the email you signed up with. |
| `CONTACT_FROM`    | Optional sender. Leave it empty until you've verified a domain in Resend.                 |
| `ALLOWED_ORIGINS` | Comma-separated origins allowed to post the form. Defaults to the local dev servers.      |

## Available scripts

| Command                       | What it does                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `npm start`                   | Dev server with live reload                                                   |
| `npm run build`               | Production build in `dist/portfolio`, with the page prerendered               |
| `npm run serve:ssr:portfolio` | Run the built server (port 4000, or `PORT`)                                   |
| `npm test`                    | Unit tests (Vitest)                                                           |
| `npm run e2e`                 | Browser tests (Playwright), desktop and mobile, with axe accessibility checks |
| `npm run lint`                | ESLint, including template accessibility rules                                |
| `npm run format`              | Prettier, which also sorts Tailwind classes                                   |

To run the browser tests against the built server instead of the dev server:

```bash
npm run build
PORT=4310 npm run serve:ssr:portfolio
PLAYWRIGHT_TEST_BASE_URL=http://localhost:4310 npx playwright test
```

## Project structure

```text
portfolio/
├── src/
│   ├── app/
│   │   ├── core/       header, menu, footer, intro loader, theme, motion
│   │   ├── sections/   one folder per page section, such as hero and about
│   │   └── shared/     the Shape component and the Reveal directive
│   ├── server/         contact API: validation, rate limit, origin check, email
│   ├── styles/         Tailwind theme, base styles, utilities, motion
│   └── server.ts       Express server: contact route, static files, Angular
├── api/                Vercel entry point, which runs the built server
├── public/             icons, photo, resume PDF and link preview image
└── e2e/                Playwright browser tests
```

## Editing content

- **Projects (hidden for now):** the section is off the page until there are real projects. To bring it back, add them to `PROJECTS` in `src/app/sections/projects/projects-data.ts`, put `<app-projects />` back between Stack and Experience in `src/app/sections/home/home.component.html`, add `#projects` to `SECTION_LINKS` in `src/app/core/site/site-info.ts` and to the tiles in `src/app/core/layout/site-menu/site-menu.component.ts`, and turn its tests back on in `e2e/portfolio.spec.ts`.
- **Experience:** `src/app/sections/experience/roles-data.ts`
- **Stack:** `src/app/sections/stack/stack-data.ts`
- **About:** the text is in `src/app/sections/about/about.component.html`, the floating chips in `src/app/sections/about/hero-chips.ts`
- **Hero titles:** `src/app/sections/hero/hero.component.ts`
- **Contact links and time zone:** `src/app/core/site/site-info.ts`
- **Resume:** replace `public/Meet-Bhut-Resume.pdf`, keeping the file name. It is public, so leave the phone number out.
- **Photo:** replace `public/meet-bhut.webp` (740×925, transparent background).

## Deployment

Vercel deploys on every push, using `vercel.json`: static files from the CDN, and everything else
(the contact API) through `api/server.mjs`, which runs the built Express server.

- Push to `development`: a preview deployment, behind the Vercel login.
- Merge into `main` and push: the live site.

Run `npm run lint`, `npm test` and the e2e tests before merging into `main`.

`RESEND_API_KEY` and `CONTACT_TO` are set in Vercel (Settings, Environment Variables) for
Production and Preview. `*.vercel.app` addresses work with no other setup.

When adding a custom domain, also add it to:

- `ALLOWED_ORIGINS` in Vercel
- `security.allowedHosts` in `angular.json`
- `og:url` and `og:image` in `src/index.html`

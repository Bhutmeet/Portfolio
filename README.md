# Meet Bhut: portfolio

A one-page portfolio for a full-stack engineer. It's built with Angular 22, and the page is prerendered at build time. An Express server serves that page and has one API route, which emails notes from the contact form through [Resend](https://resend.com).

## Run it locally

Use Node 22.22+ or 24.15+ (what Angular 22 supports).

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

## Scripts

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

## Where things are

```
src/
  app/
    core/        app-wide pieces: header, menu, footer, intro loader, theme, motion, scroll
    sections/    one folder per page section: hero, about, stack, projects, experience, contact
    shared/      the decorative Shape component and the Reveal directive
  server/        contact API: validation, rate limit, origin check, Resend mailer
  server.ts      Express server: the contact route, static files, then Angular
  styles/        Tailwind theme tokens, base styles, utilities, scroll motion
public/          favicon and icons, copied into the build as they are
e2e/             Playwright tests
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

## Deploying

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

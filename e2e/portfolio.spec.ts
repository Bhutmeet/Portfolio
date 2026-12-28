import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Load the page with the loader skipped and every scroll effect in its final state. */
async function openStill(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#contact')).toBeVisible();
  // Contact hydrates when the browser is idle. Typing before that never reaches the form
  // (only clicks are replayed), so wait until Angular drops its hydration marker.
  await expect(page.locator('app-contact-note')).not.toHaveAttribute('ngh', { timeout: 15_000 });
}

async function axeViolations(page: Page, within = 'html') {
  const { violations } = await new AxeBuilder({ page }).include(within).withTags(WCAG).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Fill the note the way a visitor does. */
async function fillNote(page: Page) {
  await page.getByLabel('my name is').fill('Asha');
  await page.getByLabel('and my email is').fill('asha@company.com');
  // The radios are visually hidden inside chip labels, so pick the way a visitor does
  await page.getByText('A frontend role', { exact: true }).click();
  await expect(page.getByRole('radio', { name: 'A frontend role' })).toBeChecked();
  await page.getByLabel("Here's what I'd like to say").fill('Looking for an Angular lead.');
}

test.describe('accessibility', () => {
  test('has no WCAG A/AA violations in the light theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openStill(page);
    expect(await axeViolations(page)).toEqual([]);
  });

  test('has no WCAG A/AA violations in the dark theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await openStill(page);
    expect(await axeViolations(page)).toEqual([]);
  });

  test('starts with a skip link to the main content', async ({ page }) => {
    await openStill(page);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main#content')).toBeFocused();
  });

  test('has one h1 with the headline', async ({ page }) => {
    await openStill(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      "Hey, I'm Meet. Full-stack engineer.",
    );
  });
});

test.describe('hero titles', () => {
  /** The first word on screen: the title whose text sits inside the clipped row. */
  const shown = (page: Page) =>
    page.locator('.hero-title').evaluateAll((titles) => {
      const row = titles[0].parentElement!.getBoundingClientRect();
      return titles
        .filter((t) => Math.abs(t.getBoundingClientRect().top - row.top) < 4)
        .map((t) => t.textContent!.replace(/\s+/g, ''));
    });

  test('slide through three titles without moving the page, and can be paused', async ({
    page,
  }) => {
    await page.goto('/');
    await page.keyboard.press('Escape');
    await expect.poll(() => shown(page)).toEqual(['Full-stack']);
    const button = page.locator('#top').getByRole('link', { name: 'Email me' });
    const before = await button.evaluate((el) => (el as HTMLElement).offsetTop);
    await expect.poll(() => shown(page), { timeout: 6000 }).toEqual(['Frntend']);
    await expect.poll(() => shown(page), { timeout: 6000 }).toEqual(['Sftware']);
    expect(await button.evaluate((el) => (el as HTMLElement).offsetTop)).toBe(before);
    expect(await axeViolations(page, '#top')).toEqual([]);

    await page.getByRole('button', { name: 'Pause animations' }).click();
    await expect.poll(() => shown(page)).toEqual(['Full-stack']);
    await page.waitForTimeout(4500);
    expect(await shown(page)).toEqual(['Full-stack']);
    await expect(page.getByRole('button', { name: 'Play animations' })).toBeVisible();
  });

  test('stay on the first title with reduced motion', async ({ page }) => {
    await openStill(page);
    await page.waitForTimeout(4500);
    expect(await shown(page)).toEqual(['Full-stack']);
    await expect(page.getByRole('button', { name: 'Pause animations' })).toBeHidden();
  });
});

test.describe('hover', () => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`fills a button without moving it (reduced motion: ${reducedMotion})`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, 'Touch screens have no hover');
      await page.emulateMedia({ reducedMotion });
      await page.goto('/');
      await page.keyboard.press('Escape');
      const buttons = page.locator('#top a.btn');
      await expect(buttons).toHaveCount(2);
      // The buttons fade up once the intro is gone
      await expect(page.locator('html')).not.toHaveClass(/intro-hold/);
      await buttons
        .first()
        .evaluate((el) => Promise.all(el.parentElement!.getAnimations().map((a) => a.finished)));

      for (const button of await buttons.all()) {
        const fill = (property: 'clipPath' | 'transitionDuration') =>
          button.evaluate((el, name) => getComputedStyle(el, '::before')[name], property);
        const before = await button.boundingBox();
        await button.hover();
        expect(await fill('transitionDuration')).toBe(reducedMotion === 'reduce' ? '0s' : '0.5s');
        await expect.poll(() => fill('clipPath')).toContain('116%');
        await expect(button).toHaveCSS('color', 'rgb(27, 25, 21)');
        expect(await button.boundingBox()).toEqual(before);
      }
    });
  }
});

test.describe('experience', () => {
  test('groups both Seaflux titles under one company', async ({ page }) => {
    await openStill(page);
    const companies = page.locator('#experience').getByRole('heading', { level: 3 });
    await expect(companies).toHaveText(['Snapfix', 'Seaflux Technologies', 'Tridhya Tech']);
    const seaflux = page.locator('#experience ol > li').nth(1);
    await expect(seaflux.getByRole('heading', { level: 4 })).toHaveText([
      'Software Engineer',
      'Junior Software Engineer',
    ]);
  });

  test('lights each company as it scrolls into view', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Escape');
    const items = page.locator('#experience ol > li');
    const dimmed = () =>
      items.evaluateAll((els) => els.map((el) => el.classList.contains('opacity-28')));
    // The first is always readable, so a jump to the section never lands on dim text
    await expect.poll(dimmed).toEqual([false, true, true]);
    for (const [index, expected] of [
      [1, [false, false, true]],
      [2, [false, false, false]],
    ] as const) {
      // Puts the company's top at 60% of the screen, so the one after it is still below
      await items.nth(index).evaluate((el) => {
        const top = el.getBoundingClientRect().top + scrollY - innerHeight * 0.6;
        scrollTo({ top, behavior: 'instant' });
      });
      await expect.poll(dimmed).toEqual(expected);
    }
  });
});

test.describe('theme', () => {
  test('follows the system, and a picked theme survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openStill(page);
    const meta = page.locator('meta[name="color-scheme"]');
    const menu = page.getByRole('group', { name: 'Theme' });
    await expect(meta).toHaveAttribute('content', 'light dark');

    await page.getByRole('button', { name: 'Theme: system' }).click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('button', { name: 'System' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await axeViolations(page)).toEqual([]);

    await menu.getByRole('button', { name: 'Dark' }).click();
    await expect(menu).toBeHidden();
    await expect(meta).toHaveAttribute('content', 'dark');
    await page.reload();
    await expect(meta).toHaveAttribute('content', 'dark');

    // Back to the system: the stored choice is cleared
    await page.getByRole('button', { name: 'Theme: dark' }).click();
    await menu.getByRole('button', { name: 'System' }).click();
    await expect(meta).toHaveAttribute('content', 'light dark');
    expect(await page.evaluate(() => localStorage.getItem('color-scheme'))).toBeNull();
  });

  test('closes the theme menu with Escape and returns focus', async ({ page }) => {
    await openStill(page);
    const button = page.getByRole('button', { name: 'Theme: system' });
    await button.click();
    await page.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Light' }).focus();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('group', { name: 'Theme' })).toBeHidden();
    await expect(button).toBeFocused();
  });
});

test.describe('layout', () => {
  test('never scrolls sideways', async ({ page }) => {
    await openStill(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('fills the first screen with the hero only', async ({ page }) => {
    await openStill(page);
    const { aboutTop, height } = await page.evaluate(() => ({
      aboutTop: document.querySelector('#about')!.getBoundingClientRect().top,
      height: innerHeight,
    }));
    expect(Math.abs(aboutTop - height)).toBeLessThanOrEqual(1);
  });

  test('fits every common width', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Sets its own sizes');
    await openStill(page);
    for (const [width, height] of [
      [320, 640],
      [360, 740],
      [390, 844],
      [844, 390],
      [768, 1024],
      [1024, 768],
      [1366, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      const outside = await page.evaluate(() => {
        const root = document.documentElement;
        const parts = [...document.querySelectorAll('.hero-title > *, #top a, #top h1 .hero-em *')];
        const cut = parts.filter((el) => {
          const { left, right } = el.getBoundingClientRect();
          return left < 0 || right > root.clientWidth;
        });
        return cut.length + Math.max(0, root.scrollWidth - root.clientWidth);
      });
      expect(outside, `${width}x${height}`).toBe(0);
    }
  });

  test('stops below the sticky header when a link jumps to a section', async ({ page }) => {
    await openStill(page);
    for (const id of ['about', 'stack', 'experience', 'contact']) {
      await page.evaluate((hash) => (location.hash = hash), id);
      const gap = () =>
        page.evaluate((section) => {
          const header = document.querySelector('app-site-header header')!.getBoundingClientRect();
          const first = document.querySelector(`#${section} :is(h2, img)`)!.getBoundingClientRect();
          return first.top - header.bottom;
        }, id);
      await expect.poll(gap, { message: id }).toBeGreaterThan(8);
      expect(await gap(), id).toBeLessThan(260);
    }
  });

  test('starts the chips beside the headline, even after a reload part-way down', async ({
    page,
  }) => {
    const chipTops = () =>
      page.evaluate(() => {
        const header = document.querySelector('app-site-header')!.getBoundingClientRect().bottom;
        const hero = document.querySelector('#top')!.getBoundingClientRect().bottom;
        return [...document.querySelectorAll('#about li > span')].map((chip) => {
          const { top, bottom } = chip.getBoundingClientRect();
          return top > header && bottom < hero;
        });
      });

    await page.goto('/');
    await page.keyboard.press('Escape');
    await page.evaluate(() => scrollTo(0, 1800));
    await page.reload();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(chipTops).toEqual([true, true, true, true]);
    // They cross the hero buttons in flight, so clicks must pass through
    for (const chip of await page.locator('#about li > span').all()) {
      await expect(chip).toHaveCSS('pointer-events', 'none');
    }
  });

  test('fits a 320px phone: no overlapping chips, clipped buttons or wrapped labels', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveClass(/intro-hold/, { timeout: 5000 });

    const box = (el: Element) => el.getBoundingClientRect();
    const chipsApart = () =>
      page.evaluate(() => {
        const chips = [...document.querySelectorAll('#about li > span')].map((c) =>
          c.getBoundingClientRect(),
        );
        return chips.every((a, i) =>
          chips
            .slice(i + 1)
            .every(
              (b) =>
                a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left,
            ),
        );
      });
    await expect.poll(chipsApart).toBe(true);

    await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
    const pill = page.locator('app-site-header header');
    await expect(pill).toHaveCSS('padding-left', '16px');
    const menu = pill.getByRole('button', { name: 'Menu' });
    expect((await menu.evaluate(box)).right).toBeLessThanOrEqual((await pill.evaluate(box)).right);

    // One line each: a wrapped label makes the button taller than its minimum height
    for (const [button, minHeight] of [
      [page.locator('#contact form button[type=submit]'), 54],
      [page.getByRole('link', { name: 'Download resume' }), 48],
    ] as const) {
      expect(await button.evaluate((el) => el.offsetHeight)).toBeLessThanOrEqual(minHeight);
    }
  });

  test('offers the resume as a PDF', async ({ page, request }) => {
    await openStill(page);
    const href = await page.getByRole('link', { name: 'Download resume' }).getAttribute('href');
    const response = await request.get(href!);
    expect(response.headers()['content-type']).toContain('application/pdf');
    await expect(page.getByRole('link', { name: 'Resume (PDF)' })).toHaveAttribute('href', href!);
  });

  test('points link previews at one address and an image that exists', async ({
    page,
    request,
  }) => {
    await openStill(page);
    const meta = (property: string) =>
      page.locator(`meta[property="og:${property}"]`).getAttribute('content');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', (await meta('url'))!);
    const image = new URL((await meta('image'))!);
    expect(image.origin).toBe(new URL((await meta('url'))!).origin);
    const response = await request.get(image.pathname);
    expect(response.headers()['content-type']).toBe('image/png');
  });

  test('gives search engines a robots file and valid structured data', async ({ request }) => {
    const robots = await request.get('/robots.txt', { maxRedirects: 0 });
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain('Allow: /');

    const html = await (await request.get('/')).text();
    const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
    expect(JSON.parse(json ?? '').mainEntity.name).toBe('Meet Bhut');
  });

  test('prerenders every section', async ({ request }) => {
    const html = await (await request.get('/')).text();
    for (const id of ['top', 'about', 'stack', 'experience', 'contact']) {
      expect(html).toContain(`id="${id}"`);
    }
    expect(html).not.toContain('projects"');
  });
});

// The section is hidden until there are real projects. To bring it back: fill in projects-data.ts,
// put <app-projects /> back in home.component.html, add #projects to SECTION_LINKS in site-info.ts
// and to the tiles in site-menu.component.ts, then remove this skip.
test.describe.skip('projects', () => {
  test('fills the progress bar at the last project', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.keyboard.press('Escape');
    const section = page.locator('#projects');
    await section.scrollIntoViewIfNeeded();
    if (isMobile) {
      // A swipe row on phones
      await section.locator('.swipe').evaluate((row) => (row.scrollLeft = row.scrollWidth));
    } else {
      // Pinned on desktop: scrolling to the end of the section moves the row to its end
      await section.evaluate((el) => {
        const r = el.getBoundingClientRect();
        scrollTo({ top: scrollY + r.top + r.height - innerHeight, behavior: 'instant' });
      });
    }
    await expect(section.getByText('03 / 03')).toBeVisible();
    const fill = () =>
      section.evaluate((el) => {
        const bar = el.querySelector('.origin-left')!;
        return bar.getBoundingClientRect().width / bar.parentElement!.getBoundingClientRect().width;
      });
    await expect.poll(fill).toBeGreaterThan(0.99);
  });
});

test.describe('menu', () => {
  test('opens as a dialog, closes with Escape and returns focus', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The menu button only shows on narrow screens');
    await openStill(page);
    const button = page.getByRole('button', { name: 'Menu' });
    await button.click();
    const dialog = page.getByRole('dialog', { name: 'Menu' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close menu' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('closes when a section is picked', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The menu button only shows on narrow screens');
    await openStill(page);
    await page.getByRole('button', { name: 'Menu' }).click();
    await page
      .getByRole('dialog')
      .getByRole('link', { name: /Experience/ })
      .click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#experience$/);
  });

  test('keeps every tile inside narrow and landscape screens', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The menu button only shows on narrow screens');
    await openStill(page);
    await page.getByRole('button', { name: 'Menu' }).click();
    for (const [width, height] of [
      [320, 640],
      [521, 360],
      [640, 360],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      const wide = await page.getByRole('dialog').evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(wide, `${width}x${height}`).toBe(0);
    }
  });
});

test.describe('contact note', () => {
  test('shows errors only after a send attempt and focuses the first problem', async ({ page }) => {
    await openStill(page);
    const name = page.getByLabel('my name is');
    const email = page.getByLabel('and my email is');
    await name.click();
    await email.click();
    await expect(name).toHaveAttribute('aria-invalid', 'false');
    await expect(page.locator('#note-error')).toHaveCount(0);

    await page.getByRole('button', { name: 'Send note' }).click();
    await expect(page.locator('#note-error')).toHaveText(/Add your name and a full email address/);
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAccessibleDescription(/Add your name/);
    await expect(name).toBeFocused();

    await name.fill('Asha');
    await expect(page.locator('#note-error')).toHaveText(/That email looks incomplete/);
    await expect(name).toHaveAttribute('aria-invalid', 'false');
  });

  test('sends a valid note to the inbox and shows it is busy meanwhile', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    let posted: Record<string, unknown> = {};
    await page.route('**/api/contact', async (route) => {
      posted = route.request().postDataJSON();
      await held;
      await route.fulfill({ json: { ok: true } });
    });

    await openStill(page);
    await fillNote(page);
    const button = page.locator('#contact form button[type=submit]');
    await button.click();
    await expect(button).toHaveText(/Sending…/);
    await expect(button).toHaveAttribute('aria-busy', 'true');

    release();
    await expect(page.getByText("Sent. I'll reply to asha@company.com soon.")).toBeVisible();
    await expect(button).toHaveText(/Send note/);
    await expect(button).not.toHaveAttribute('aria-busy');
    expect(posted).toMatchObject({
      name: 'Asha',
      email: 'asha@company.com',
      topic: 'a frontend role',
      message: 'Looking for an Angular lead.',
    });
    // The whole form resets for the next note, with no errors on the empty fields
    await expect(page.getByLabel("Here's what I'd like to say")).toHaveValue('');
    await expect(page.getByLabel('my name is')).toHaveValue('');
    await expect(page.getByLabel('and my email is')).toHaveValue('');
    await expect(page.getByRole('radio', { name: 'A frontend role' })).not.toBeChecked();
    await expect(page.locator('#note-error')).toHaveCount(0);
  });

  for (const [status, copy] of [
    [429, /a lot of notes in a short time/],
    [500, /did not send/],
  ] as const) {
    test(`offers the email app when the server answers ${status}`, async ({ page }) => {
      await page.route('**/api/contact', (route) =>
        route.fulfill({ status, json: { ok: false, error: 'x' } }),
      );
      await openStill(page);
      await fillNote(page);
      await page.getByRole('button', { name: 'Send note' }).click();
      await expect(page.getByText(copy)).toBeVisible();
      const fallback = page.getByRole('link', { name: 'open your email app with this note' });
      await expect(fallback).toHaveAttribute(
        'href',
        /^mailto:.*Looking%20for%20an%20Angular%20lead/,
      );
      // Nothing was cleared, so the visitor can retry
      await expect(page.getByLabel("Here's what I'd like to say")).toHaveValue(
        'Looking for an Angular lead.',
      );
      expect(await axeViolations(page)).toEqual([]);
    });
  }

  test('stops typing at the same limits the server enforces', async ({ page }) => {
    await openStill(page);
    await expect(page.getByLabel('my name is')).toHaveAttribute('maxlength', '100');
    await expect(page.getByLabel('and my email is')).toHaveAttribute('maxlength', '254');
    await expect(page.getByLabel("Here's what I'd like to say")).toHaveAttribute(
      'maxlength',
      '2000',
    );
  });
});

test.describe('intro loader', () => {
  test('is skipped with reduced motion', async ({ page }) => {
    await openStill(page);
    await expect(page.locator('.intro-loader')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/intro-hold/);
  });

  test('finishes by itself on a first visit', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.intro-loader')).toBeVisible();
    // Nothing of the later titles may show through as the loader fades
    const peeking = await page.locator('.hero-title').evaluateAll((titles) => {
      const row = titles[0].parentElement!.getBoundingClientRect();
      return titles.slice(1).filter((t) => {
        const { top, bottom } = t.firstElementChild!.getBoundingClientRect();
        return bottom > row.top + 4 && top < row.bottom - 4;
      }).length;
    });
    expect(peeking).toBe(0);
    await expect(page.locator('.intro-loader')).toHaveCount(0, { timeout: 4000 });
    await expect(page.locator('html')).not.toHaveClass(/intro-hold/);
  });

  test('loads without layout shift', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.intro-loader')).toHaveCount(0, { timeout: 8000 });
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          new PerformanceObserver((list) =>
            resolve(
              list
                .getEntries()
                .reduce(
                  (sum, entry) => sum + (entry as PerformanceEntry & { value: number }).value,
                  0,
                ),
            ),
          ).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve(0), 500);
        }),
    );
    // Google's limit for a good score
    expect(shift).toBeLessThan(0.1);
  });

  test('plays, can be skipped with Escape, then hands over to the hero', async ({ page }) => {
    await page.goto('/');
    const loader = page.getByRole('status', { name: /Loading Meet Bhut/ });
    await expect(loader).toBeVisible();
    await page.keyboard.press('Escape');
    // Skipping jumps to the last second of the loader
    await expect(page.locator('.intro-loader')).toHaveCount(0, { timeout: 3000 });
    await expect(page.locator('html')).not.toHaveClass(/intro-hold/);
  });
});

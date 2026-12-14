import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Load the page with the loader skipped and every scroll effect in its final state. */
async function openStill(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#contact')).toBeVisible();
}

async function axeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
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
      'I build. I solve. I ship.',
    );
  });
});

test.describe('theme', () => {
  test('follows the system, and the toggle choice survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openStill(page);
    const meta = page.locator('meta[name="color-scheme"]');
    await expect(meta).toHaveAttribute('content', 'light dark');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(meta).toHaveAttribute('content', 'dark');
    await page.reload();
    await expect(meta).toHaveAttribute('content', 'dark');
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

    // Back to the system's choice: the stored override is cleared
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(meta).toHaveAttribute('content', 'light dark');
    expect(await page.evaluate(() => localStorage.getItem('color-scheme'))).toBeNull();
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

  test('prerenders every section', async ({ request }) => {
    const html = await (await request.get('/')).text();
    for (const id of ['top', 'about', 'stack', 'projects', 'experience', 'contact']) {
      expect(html).toContain(`id="${id}"`);
    }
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

  test('hands a valid note to the email app', async ({ page }) => {
    await openStill(page);
    await page.getByLabel('my name is').fill('Asha');
    await page.getByLabel('and my email is').fill('asha@company.com');
    // The radios are visually hidden inside chip labels, so pick the way a visitor does
    await page.getByText('A frontend role', { exact: true }).click();
    await expect(page.getByRole('radio', { name: 'A frontend role' })).toBeChecked();
    await expect(page.getByText('a frontend role', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Send note' }).click();
    await expect(page.getByText('Your email app should open with this note')).toBeVisible();
    await expect(page.locator('#note-error')).toHaveCount(0);
  });
});

test.describe('intro loader', () => {
  test('is skipped with reduced motion', async ({ page }) => {
    await openStill(page);
    await expect(page.locator('.intro-loader')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/intro-hold/);
  });

  test('plays, can be skipped with Escape, then hands over to the hero', async ({ page }) => {
    await page.goto('/');
    const loader = page.getByRole('status', { name: /Loading Meet Bhut/ });
    await expect(loader).toBeVisible();
    await page.keyboard.press('Escape');
    // Skipping jumps to 3.45s of a 4.98s loader
    await expect(page.locator('.intro-loader')).toHaveCount(0, { timeout: 3000 });
    await expect(page.locator('html')).not.toHaveClass(/intro-hold/);
  });
});

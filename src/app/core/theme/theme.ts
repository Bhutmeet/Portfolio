import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, PLATFORM_ID, Service, signal } from '@angular/core';

export type Scheme = 'light' | 'dark';
export const SCHEME_STORAGE_KEY = 'color-scheme';

/**
 * Two-state toggle rule. The toggle flips whatever is on screen right now.
 * If the new scheme matches the system preference, the override is cleared
 * (the site goes back to following the system); otherwise the new scheme is stored.
 * Returns the override to store, or null to clear it.
 */
export function nextOverride(renderedDark: boolean, systemDark: boolean): Scheme | null {
  const target: Scheme = renderedDark ? 'light' : 'dark';
  const system: Scheme = systemDark ? 'dark' : 'light';
  return target === system ? null : target;
}

/**
 * Light/dark theme. The site follows the system by default; the header toggle overrides it.
 * The override lives in localStorage and in <meta name="color-scheme">, which CSS maps onto
 * color-scheme (see styles/base.css). An inline script in index.html applies it before paint.
 */
@Service()
export class Theme {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly override = signal<Scheme | null>(null);
  readonly systemDark = signal(false);
  readonly dark = computed(() => {
    const o = this.override();
    return o ? o === 'dark' : this.systemDark();
  });

  constructor() {
    const win = this.doc.defaultView;
    if (!this.browser || !win) return;

    const query = win.matchMedia?.('(prefers-color-scheme: dark)');
    if (query) {
      this.systemDark.set(query.matches);
      query.addEventListener('change', (e) => this.systemDark.set(e.matches));
    }
    this.override.set(this.readStored());

    // Keep tabs in sync
    win.addEventListener('storage', (e) => {
      if (e.key !== SCHEME_STORAGE_KEY) return;
      this.override.set(this.readStored());
      this.applyMeta();
    });
  }

  toggle(): void {
    const next = nextOverride(this.dark(), this.systemDark());
    this.override.set(next);
    try {
      if (next) localStorage.setItem(SCHEME_STORAGE_KEY, next);
      else localStorage.removeItem(SCHEME_STORAGE_KEY);
    } catch {
      // Storage blocked: the theme still applies for this page view.
    }
    this.applyMeta();
  }

  private readStored(): Scheme | null {
    try {
      const v = localStorage.getItem(SCHEME_STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }

  private applyMeta(): void {
    const meta = this.doc.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = this.override() ?? 'light dark';
  }
}

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, PLATFORM_ID, Service, signal } from '@angular/core';

type Scheme = 'light' | 'dark';
// Also read by the inline script in index.html
export const SCHEME_STORAGE_KEY = 'color-scheme';

/**
 * The toggle flips what is on screen. A result that matches the system clears the override
 * (null), so the site follows the system again.
 */
export function nextOverride(renderedDark: boolean, systemDark: boolean): Scheme | null {
  const target: Scheme = renderedDark ? 'light' : 'dark';
  const system: Scheme = systemDark ? 'dark' : 'light';
  return target === system ? null : target;
}

/**
 * The override lives in localStorage and in <meta name="color-scheme">, which base.css maps
 * onto color-scheme. index.html's inline script applies it before first paint.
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

    // Another tab toggled the theme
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

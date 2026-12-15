import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, PLATFORM_ID, Service, signal } from '@angular/core';

type Scheme = 'light' | 'dark';
export type ThemeChoice = Scheme | 'system';
// Also read by the inline script in index.html
export const SCHEME_STORAGE_KEY = 'color-scheme';

/**
 * The override lives in localStorage and in <meta name="color-scheme">, which base.css maps
 * onto color-scheme. index.html's inline script applies it before first paint.
 */
@Service()
export class Theme {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly override = signal<Scheme | null>(null);
  readonly choice = computed<ThemeChoice>(() => this.override() ?? 'system');

  constructor() {
    const win = this.doc.defaultView;
    if (!this.browser || !win) return;
    this.override.set(this.readStored());

    // Another tab changed the theme
    win.addEventListener('storage', (e) => {
      if (e.key !== SCHEME_STORAGE_KEY) return;
      this.override.set(this.readStored());
      this.applyMeta();
    });
  }

  choose(choice: ThemeChoice): void {
    const next = choice === 'system' ? null : choice;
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

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';

export type IntroMode = 'full' | 'short' | 'none';
export const INTRO_SESSION_KEY = 'mb-intro';

/**
 * Intro loader state. index.html's inline script picks the mode before first paint by
 * putting `intro`, `intro-short` or `no-intro` on <html>, plus `intro-hold`, which pauses
 * the hero entrance until the loader hands over.
 */
@Service()
export class IntroState {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** The loader is still on screen. */
  readonly active = signal(true);

  /** Which version of the loader to play (read from <html> in the browser). */
  mode(): IntroMode {
    if (!this.browser) return 'full';
    const cls = this.doc.documentElement.classList;
    if (cls.contains('no-intro')) return 'none';
    return cls.contains('intro-short') ? 'short' : 'full';
  }

  /** Let the hero entrance play (called as the loader starts fading out). */
  release(): void {
    this.doc.documentElement.classList.remove('intro-hold');
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Storage blocked: the full loader plays again next time.
    }
  }

  /** The loader has gone. */
  finish(): void {
    this.release();
    this.active.set(false);
  }
}

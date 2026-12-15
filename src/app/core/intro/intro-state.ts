import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';

type IntroMode = 'full' | 'short' | 'none';
// Also read by the inline script in index.html
const INTRO_SESSION_KEY = 'mb-intro';

/**
 * index.html's inline script picks the mode before first paint (`intro`, `intro-short` or
 * `no-intro` on <html>) and adds `intro-hold`, which pauses the hero entrance until release().
 */
@Service()
export class IntroState {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly active = signal(true);

  mode(): IntroMode {
    if (!this.browser) return 'full';
    const cls = this.doc.documentElement.classList;
    if (cls.contains('no-intro')) return 'none';
    return cls.contains('intro-short') ? 'short' : 'full';
  }

  /** Called as the loader starts fading out. */
  release(): void {
    this.doc.documentElement.classList.remove('intro-hold');
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Storage blocked: the full loader plays again next time.
    }
  }

  finish(): void {
    this.release();
    this.active.set(false);
  }
}

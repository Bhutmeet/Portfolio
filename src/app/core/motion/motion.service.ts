import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal, WritableSignal } from '@angular/core';

/** Motion media queries. Both stay false on the server. */
@Service()
export class Motion {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly reduced = signal(false);
  /** The primary pointer can't hover, as on touch screens. */
  readonly touch = signal(false);

  constructor() {
    const win = this.doc.defaultView;
    if (!this.browser || !win?.matchMedia) return;
    this.watch(win.matchMedia('(prefers-reduced-motion: reduce)'), this.reduced);
    this.watch(win.matchMedia('(hover: none)'), this.touch);
  }

  private watch(query: MediaQueryList, target: WritableSignal<boolean>): void {
    target.set(query.matches);
    query.addEventListener('change', (e) => target.set(e.matches));
  }
}

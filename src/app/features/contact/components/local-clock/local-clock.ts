import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';

import { SITE } from '../../../../core/site/site-info';

/**
 * Meet's local time. The prerendered page cannot know the time, so it shows the time zone
 * until the browser takes over, then refreshes every 30 seconds.
 */
@Component({
  selector: 'app-local-clock',
  template: `
    @if (time(); as t) {
      It's <span class="font-bold text-night tabular-nums">{{ t }}</span> for me (IST)
    } @else {
      I work on India Standard Time (IST)
    }
  `,
})
export class LocalClock {
  protected readonly time = signal('');

  constructor() {
    const doc = inject(DOCUMENT);
    let timer = 0;
    let win: Window | null = null;

    afterNextRender(() => {
      win = doc.defaultView;
      if (!win) return;
      const tick = () =>
        this.time.set(
          new Date().toLocaleTimeString('en-IN', {
            timeZone: SITE.timeZone,
            hour: 'numeric',
            minute: '2-digit',
          }),
        );
      tick();
      timer = win.setInterval(tick, 30_000);
    });

    inject(DestroyRef).onDestroy(() => win?.clearInterval(timer));
  }
}

import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChildren,
} from '@angular/core';

import { clamp01 } from '../../core/motion/easing';
import { Motion } from '../../core/motion/motion.service';
import { SITE } from '../../core/site/site-info';
import { Viewport } from '../../core/viewport/viewport.service';
import { Reveal } from '../../shared/directives/reveal.directive';
import { EMPLOYERS } from './roles-data';

@Component({
  imports: [Reveal],
  selector: 'app-experience',
  templateUrl: './experience.component.html',
  host: { class: 'block' },
})
export class Experience {
  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly segments = viewChildren<ElementRef<HTMLElement>>('segment');

  protected readonly employers = EMPLOYERS;
  protected readonly resume = SITE.resume;
  /** Number of employers lit. Everything is lit until the browser measures (and with reduced motion). */
  protected readonly lit = signal(EMPLOYERS.length);

  constructor() {
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);
    const viewport = inject(Viewport);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || motion.reduced()) return;

      // Each company lights up just after it enters the screen, and the line beside it fills to a
      // point 62% down the screen. The first one is always lit, so a jump here lands on readable text.
      const paint = () => {
        const vh = win.innerHeight;
        const rects = this.items().map((item) => item.nativeElement.getBoundingClientRect());
        this.lit.set(Math.max(1, rects.filter((r) => r.top < vh * 0.85).length));
        this.segments().forEach((seg, i) => {
          const fill = clamp01((vh * 0.62 - rects[i].top) / rects[i].height);
          seg.nativeElement.style.transform = `scaleY(${fill.toFixed(3)})`;
        });
      };

      paint();
      const off = viewport.onFrame(paint);
      destroyRef.onDestroy(off);
    });
  }
}

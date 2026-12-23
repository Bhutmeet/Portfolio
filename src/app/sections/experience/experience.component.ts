import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

import { clamp01 } from '../../core/motion/easing';
import { Motion } from '../../core/motion/motion.service';
import { SITE } from '../../core/site/site-info';
import { Viewport } from '../../core/viewport/viewport.service';
import { Reveal } from '../../shared/directives/reveal.directive';
import { EDUCATION, ROLES } from './roles-data';

/** How far through the role list the reader has scrolled, measured at 62% of the viewport. */
const timelineProgress = (top: number, height: number, viewportHeight: number) =>
  clamp01((viewportHeight * 0.62 - top) / height);

@Component({
  imports: [Reveal],
  selector: 'app-experience',
  templateUrl: './experience.component.html',
  host: { class: 'block' },
})
export class Experience {
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly segments = viewChildren<ElementRef<HTMLElement>>('segment');

  protected readonly roles = ROLES;
  protected readonly education = EDUCATION;
  protected readonly resume = SITE.resume;
  /** Number of roles lit. Everything is lit until the browser measures (and with reduced motion). */
  protected readonly lit = signal(ROLES.length);

  constructor() {
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);
    const viewport = inject(Viewport);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || motion.reduced()) return;
      const n = this.roles.length;

      const paint = () => {
        const r = this.list().nativeElement.getBoundingClientRect();
        const p = timelineProgress(r.top, r.height, win.innerHeight);
        let lit = 0;
        for (let i = 0; i < n; i++) if (p >= i / n + 0.02) lit = i + 1;
        this.lit.set(lit);
        this.segments().forEach((seg, i) => {
          const fill = clamp01((p - (i / n + 0.02)) * n);
          seg.nativeElement.style.transform = `scaleY(${fill.toFixed(3)})`;
        });
      };

      paint();
      const off = viewport.onFrame(paint);
      destroyRef.onDestroy(off);
    });
  }
}

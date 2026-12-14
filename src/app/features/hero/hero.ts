import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

import { Motion } from '../../core/motion/motion';
import { SITE } from '../../core/site/site-info';
import { Viewport } from '../../core/viewport/viewport';
import { Shape } from '../../shared/components/shape/shape';

/**
 * Hero: headline with the spinning O, falling and floating shapes.
 * With a mouse the shapes parallax with the cursor; on touch screens they drift with scroll.
 */
@Component({
  imports: [Shape],
  selector: 'app-hero',
  styleUrl: './hero.css',
  templateUrl: './hero.html',
  host: { class: 'block' },
})
export class Hero {
  private readonly heroRef = viewChild.required<ElementRef<HTMLElement>>('hero');
  protected readonly mailto = `mailto:${SITE.email}`;

  /**
   * Where the four chips start, before they fly into the About photo frame.
   * Positions follow the design: desktop, 761–1000px, and phone (≤760px).
   */
  protected readonly anchors = [
    { id: 0, position: 'top-24 left-[9%] max-sm:top-3.5 max-sm:left-[5%]' },
    {
      id: 1,
      position:
        'top-[118px] right-[22%] max-sm:top-6 max-sm:right-auto max-sm:left-[calc(100%-112px)]',
    },
    { id: 2, position: 'top-[470px] left-[11%] max-sm:top-[420px] max-sm:left-[6%]' },
    {
      id: 3,
      position:
        'top-[420px] right-[21%] max-sm:right-auto max-sm:left-[calc(100%-236px)] sm:max-[1001px]:right-auto sm:max-[1001px]:left-[calc(100%-262px)]',
    },
  ] as const;

  constructor() {
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);
    const viewport = inject(Viewport);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || motion.reduced()) return;
      const hero = this.heroRef().nativeElement;
      const layers = [...hero.querySelectorAll<HTMLElement>('[data-px]')].map((el) => ({
        el,
        k: Number(el.dataset['px']),
      }));
      const apply = (mx: number, my: number) => {
        for (const { el, k } of layers) {
          el.style.transform = `translate3d(${(mx * k).toFixed(1)}px, ${(my * k).toFixed(1)}px, 0)`;
        }
      };

      let frame = 0;
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || frame) return;
        frame = win.requestAnimationFrame(() => {
          frame = 0;
          const r = hero.getBoundingClientRect();
          apply((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
        });
      };
      hero.addEventListener('pointermove', onMove, { passive: true });

      // Touch screens have no cursor: drift with the scroll instead
      const off = viewport.onFrame(() => {
        if (motion.touch()) apply(0, -Math.min(1, viewport.scrollY / 360) * 1.1);
      });

      destroyRef.onDestroy(() => {
        hero.removeEventListener('pointermove', onMove);
        off();
        win.cancelAnimationFrame(frame);
      });
    });
  }
}

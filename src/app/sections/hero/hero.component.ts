import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { Motion } from '../../core/motion/motion.service';
import { SITE } from '../../core/site/site-info';
import { Viewport } from '../../core/viewport/viewport.service';
import { Shape } from '../../shared/components/shape.component';

/** With a mouse the shapes parallax with the cursor; on touch screens they drift with scroll. */
@Component({
  imports: [Shape],
  selector: 'app-hero',
  styleUrl: './hero.component.css',
  templateUrl: './hero.component.html',
  host: { class: 'block' },
})
export class Hero {
  private readonly heroRef = viewChild.required<ElementRef<HTMLElement>>('hero');
  protected readonly mailto = `mailto:${SITE.email}`;

  /** The first word of the headline, sliding through three titles; the first is the default. */
  protected readonly titles = [
    { start: 'Full-stack', end: '', delay: 0 },
    { start: 'Fr', end: 'ntend', delay: -7 },
    { start: 'S', end: 'ftware', delay: -3.5 },
  ] as const;

  /**
   * Where the four chips start (their top-left corner), before they fly into the About photo
   * frame. Placed against the edges of the headline-and-buttons box.
   * - Phone (<761px): Angular and Node.js above the headline, React and the years chip below
   *   the buttons (stacked under 380px, where they cannot sit side by side).
   * - 761px up: Angular and Node.js on either side of the introduction.
   * - 1101px up: React and the years chip on either side of the buttons; narrower screens keep
   *   them below, where the 206px years chip has room.
   */
  protected readonly anchors = [
    { id: 0, position: 'top-1 left-0 sm:-top-3 2xl:left-[3%]' },
    {
      id: 1,
      position: 'top-3 left-[calc(100%-98px)] sm:-top-7 lg:-top-1',
    },
    {
      id: 2,
      position:
        'top-[calc(100%-56px)] left-0 max-[380px]:top-[calc(100%-126px)] sm:left-[8%] 2xl:left-[10%]',
    },
    {
      id: 3,
      position:
        'top-[calc(100%-56px)] left-[calc(100%-206px)] max-[380px]:top-[calc(100%-70px)] sm:left-[calc(92%-206px)] xl:left-[calc(100%-210px)]',
    },
  ] as const;

  /** Moving content that never ends needs a way to stop it (WCAG 2.2.2). Covers the whole page. */
  protected readonly paused = signal(false);
  private readonly root = inject(DOCUMENT).documentElement;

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
        depth: Number(el.dataset['px']),
      }));
      const apply = (mx: number, my: number) => {
        for (const { el, depth } of layers) {
          el.style.transform = `translate3d(${(mx * depth).toFixed(1)}px, ${(my * depth).toFixed(1)}px, 0)`;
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

  protected togglePause(): void {
    this.paused.update((paused) => !paused);
    this.root.classList.toggle('motion-paused', this.paused());
  }
}

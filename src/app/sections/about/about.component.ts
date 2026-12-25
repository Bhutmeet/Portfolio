import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';

import { Motion } from '../../core/motion/motion.service';
import { Viewport } from '../../core/viewport/viewport.service';
import { Shape } from '../../shared/components/shape.component';
import { Reveal } from '../../shared/directives/reveal.directive';
import { ChipGeometry, chipGeometry, chipTransform } from './chip-flight';
import { HERO_CHIPS } from './hero-chips';

/** Where each hero chip comes to rest around the photo, clear of the face. */
const SLOTS = [
  'top-0 -left-10 sm:top-[14%]',
  'top-[53%] -right-12',
  'bottom-[20%] -left-7.5',
  '-bottom-4.5 -right-5',
];

/** The portrait, where the hero chips land, beside a short introduction. */
@Component({
  imports: [NgOptimizedImage, Reveal, Shape],
  selector: 'app-about',
  styleUrl: './about.component.css',
  templateUrl: './about.component.html',
  host: { class: 'block' },
})
export class About {
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly frameCell = viewChild.required<ElementRef<HTMLElement>>('frameCell');
  private readonly slotEls = viewChildren<ElementRef<HTMLElement>>('slot');
  private readonly chipEls = viewChildren<ElementRef<HTMLElement>>('chip');

  protected readonly chips = HERO_CHIPS.map((chip, i) => ({ ...chip, slot: SLOTS[i] }));

  constructor() {
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);
    const viewport = inject(Viewport);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win) return;
      let geometry: (ChipGeometry | null)[] = [];
      let frame = 0;
      let chipsFly = false;

      const paint = () => {
        const sy = viewport.scrollY;
        const chips = this.chipEls();
        this.chips.forEach((chip, i) => {
          const el = chips[i]?.nativeElement;
          if (el) el.style.transform = chipTransform(geometry[i] ?? null, sy, chip.r0, chip.r1);
        });
      };

      const measureChips = () => {
        const sec = this.section().nativeElement;
        const anchors = doc.querySelectorAll<HTMLElement>('[data-chip-anchor]');
        const secTop = sec.getBoundingClientRect().top + viewport.scrollY;
        geometry = chipsFly
          ? this.slotEls().map((slot, i) => {
              const anchor = anchors[i];
              if (!anchor) return null;
              return chipGeometry(
                anchor.getBoundingClientRect(),
                slot.nativeElement.getBoundingClientRect(),
                secTop,
              );
            })
          : [];
        paint();
      };

      const measure = () => {
        chipsFly = !motion.reduced() && win.innerHeight <= 1400;
        win.cancelAnimationFrame(frame);
        frame = win.requestAnimationFrame(measureChips);
      };

      measure();
      doc.fonts?.ready.then(measure).catch(() => undefined);
      const offFrame = viewport.onFrame(paint);
      const offResize = viewport.onResize(measure);

      // Anchors and slots also move without a resize, when the hero or the photo settles its size
      const observer = new ResizeObserver(measure);
      observer.observe(this.frameCell().nativeElement);
      const hero = doc.getElementById('top');
      if (hero) observer.observe(hero);

      destroyRef.onDestroy(() => {
        offFrame();
        offResize();
        observer.disconnect();
        win.cancelAnimationFrame(frame);
      });
    });
  }
}

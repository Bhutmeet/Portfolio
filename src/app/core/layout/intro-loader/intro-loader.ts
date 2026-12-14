import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

import { IntroState } from '../../intro/intro-state';
import { LOADER_LETTERS, LOADER_TIME, loaderFrame } from './loader-geometry';

/**
 * Name loader. Plays in full on the first visit of a session and from the settle point on
 * later visits; never with reduced motion (index.html decides before first paint).
 * A click or Escape skips ahead to where the name settles into one line.
 */
@Component({
  imports: [NgTemplateOutlet],
  selector: 'app-intro-loader',
  templateUrl: './intro-loader.html',
})
export class IntroLoader {
  protected readonly intro = inject(IntroState);
  protected readonly letters = LOADER_LETTERS;
  private readonly loader = viewChild<ElementRef<HTMLElement>>('loader');

  constructor() {
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      const el = this.loader()?.nativeElement;
      const mode = this.intro.mode();
      if (!win || !el || mode === 'none') {
        this.intro.finish();
        return;
      }

      const boxes = [...el.querySelectorAll<SVGElement>('[data-l]')];
      const panel = el.querySelector<HTMLElement>('[data-panel]');
      const bar = el.querySelector<HTMLElement>('[data-bar]');
      let start = win.performance.now() - (mode === 'short' ? LOADER_TIME.settle : 0);
      let released = false;
      let frame = 0;

      const paint = (t: number) => {
        const f = loaderFrame(t, el.clientWidth, el.clientHeight);
        boxes.forEach((svg) => {
          const box = f.letters[Number(svg.dataset['l'])];
          svg.style.left = `${box.x.toFixed(1)}px`;
          svg.style.top = `${box.y.toFixed(1)}px`;
          svg.style.width = `${box.w.toFixed(1)}px`;
          svg.style.height = `${box.h.toFixed(1)}px`;
        });
        if (panel) panel.style.clipPath = `inset(0 0 ${(f.wipe * 100).toFixed(2)}% 0)`;
        if (bar) bar.style.transform = `scaleX(${f.bar.toFixed(4)})`;
        el.style.opacity = f.opacity.toFixed(3);
      };

      const tick = (now: number) => {
        const t = now - start;
        paint(t);
        if (t >= LOADER_TIME.release && !released) {
          released = true;
          el.style.pointerEvents = 'none';
          this.intro.release();
        }
        if (t >= LOADER_TIME.end) {
          this.intro.finish();
          return;
        }
        frame = win.requestAnimationFrame(tick);
      };

      const skip = () => {
        const now = win.performance.now();
        if (now - start < LOADER_TIME.settle) start = now - LOADER_TIME.settle;
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') skip();
      };

      el.addEventListener('click', skip);
      doc.addEventListener('keydown', onKey);
      frame = win.requestAnimationFrame(tick);

      destroyRef.onDestroy(() => {
        win.cancelAnimationFrame(frame);
        el.removeEventListener('click', skip);
        doc.removeEventListener('keydown', onKey);
      });
    });
  }
}

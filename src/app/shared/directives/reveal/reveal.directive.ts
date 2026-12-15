import { DOCUMENT } from '@angular/common';
import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

import { Motion } from '../../../core/motion/motion.service';

let observer: IntersectionObserver | null = null;

/**
 * Below 960px, headings and About chapters rise in as they scroll into view.
 * Adds the `rvm` class (styled in styles/motion.css) and sets `data-in` once the element
 * enters. Elements already on screen when the page hydrates are marked in-view at once,
 * so nothing that was visible in the prerendered page disappears.
 */
@Directive({
  selector: '[appReveal]',
  host: { class: 'rvm' },
})
export class Reveal {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || motion.reduced() || typeof IntersectionObserver === 'undefined') return;

      const rect = el.getBoundingClientRect();
      if (rect.top < win.innerHeight && rect.bottom > 0) el.setAttribute('data-in', '');

      observer ??= new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.setAttribute('data-in', '');
            observer?.unobserve(entry.target);
          }),
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );
      if (!el.hasAttribute('data-in')) observer.observe(el);
      doc.documentElement.classList.add('rv-on');
    });

    inject(DestroyRef).onDestroy(() => observer?.unobserve(el));
  }
}

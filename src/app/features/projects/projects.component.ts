import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { clamp, clamp01, pinProgress } from '../../core/motion/easing';
import { Motion } from '../../core/motion/motion.service';
import { SITE } from '../../core/site/site-info';
import { Viewport } from '../../core/viewport/viewport.service';
import { Shape } from '../../shared/components/shape/shape.component';
import { Reveal } from '../../shared/directives/reveal/reveal.directive';
import { ProjectCard } from './components/project-card/project-card.component';
import { VISIBLE_PROJECTS } from './projects-data';

const pad = (n: number) => String(n).padStart(2, '0');

/** On wide screens the section pins and vertical scroll moves the cards sideways; elsewhere it's a native swipe. */
@Component({
  imports: [ProjectCard, Reveal, Shape],
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  host: { class: 'block' },
})
export class Projects {
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly wrapper = viewChild.required<ElementRef<HTMLElement>>('wrapper');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');

  protected readonly projects = VISIBLE_PROJECTS.map((project, i) => ({
    project,
    num: pad(i + 1),
  }));
  protected readonly linkedin = SITE.linkedin;

  protected readonly pinned = signal(false);
  protected readonly panelHeight = signal(900);
  protected readonly travel = signal(0);
  /** 1-based index of the card the counter shows. */
  protected readonly current = signal(1);

  protected readonly counter = computed(() => {
    const n = this.projects.length;
    return n > 1 ? `${pad(this.current())} / ${pad(n)}` : `${pad(n)} projects`;
  });
  protected readonly cardHeight = computed(() => clamp(this.panelHeight() - 300, 340, 580));

  constructor() {
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);
    const viewport = inject(Viewport);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win) return;
      const wrapper = this.wrapper().nativeElement;
      const track = this.track().nativeElement;
      const bar = this.bar().nativeElement;
      const n = this.projects.length;
      // Browsers without view(inline) timelines get the card swing from script
      const scriptedSwing = !win.CSS?.supports?.('animation-timeline: view(inline)');

      const show = (p: number) => {
        // `scale`, not `transform`: the starting class sets `scale`, and the two would multiply
        bar.style.scale = `${Math.max(0.04, p).toFixed(3)} 1`;
        this.current.set(Math.min(n, Math.round(p * Math.max(0, n - 1)) + 1));
      };

      const swing = () => {
        if (!scriptedSwing || motion.reduced()) return;
        const wr = wrapper.getBoundingClientRect();
        const centre = wr.left + wr.width / 2;
        track.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
          const r = card.getBoundingClientRect();
          const d = clamp((r.left + r.width / 2 - centre) / wr.width, -1, 1);
          card.style.scale = (1 - 0.07 * Math.abs(d)).toFixed(3);
          card.style.rotate = `${(d * 2.4).toFixed(2)}deg`;
        });
      };

      const onSwipe = () => {
        if (this.pinned()) return;
        const max = wrapper.scrollWidth - wrapper.clientWidth;
        show(max > 0 ? clamp01(wrapper.scrollLeft / max) : 0);
        swing();
      };

      const paint = () => {
        if (!this.pinned()) return;
        const r = this.section().nativeElement.getBoundingClientRect();
        const p = pinProgress(r.top, r.height, win.innerHeight);
        track.style.transform = `translate3d(${(-p * this.travel()).toFixed(1)}px, 0, 0)`;
        show(p);
      };

      const measure = () => {
        const w = win.innerWidth;
        const h = win.innerHeight;
        const wrapW = wrapper.clientWidth;
        const padX = Math.max(20, Math.round((wrapW - 1280) / 2 + 48));
        wrapper.style.setProperty('--pad-x', `${padX}px`);
        const last = track.lastElementChild as HTMLElement | null;
        const end = last ? last.offsetLeft + last.offsetWidth : track.scrollWidth;
        const travel = Math.max(0, end + padX - wrapW);
        const pin = !motion.reduced() && w >= 900 && h >= 560 && h <= 1400 && travel > 0;

        this.pinned.set(pin);
        this.panelHeight.set(h);
        this.travel.set(travel);
        if (pin) {
          wrapper.scrollLeft = 0;
          paint();
        } else {
          track.style.transform = '';
          onSwipe();
        }
      };

      measure();
      doc.fonts?.ready.then(measure).catch(() => undefined);
      wrapper.addEventListener('scroll', onSwipe, { passive: true });
      const offFrame = viewport.onFrame(paint);
      const offResize = viewport.onResize(measure);

      destroyRef.onDestroy(() => {
        wrapper.removeEventListener('scroll', onSwipe);
        offFrame();
        offResize();
      });
    });
  }
}

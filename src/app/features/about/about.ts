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
  viewChildren,
} from '@angular/core';

import { pinProgress } from '../../core/motion/easing';
import { Motion } from '../../core/motion/motion';
import { Viewport } from '../../core/viewport/viewport';
import { Shape, ShapeKind } from '../../shared/components/shape/shape';
import { Reveal } from '../../shared/directives/reveal/reveal';
import { ABOUT_CHAPTERS, HERO_CHIPS } from './about-chapters';
import { TextPart } from './chapter.model';
import { ChipGeometry, chipGeometry, chipTransform } from './chip-flight';

interface Segment {
  text: string;
  em: boolean;
  nowrap: boolean;
}

const toSegments = (parts: readonly TextPart[]): Segment[] =>
  parts.map((part) =>
    typeof part === 'string'
      ? { text: part, em: false, nowrap: false }
      : 'em' in part
        ? { text: part.em, em: true, nowrap: false }
        : { text: part.nowrap, em: false, nowrap: true },
  );

/** One sticker per chapter, swapped on the photo's top-right corner. */
const STICKERS: readonly { kind: ShapeKind; fill: string; size: string; position: string }[] = [
  {
    kind: 'star',
    fill: 'var(--color-lilac)',
    size: 'size-[72px]',
    position: '-top-[26px] -right-[26px]',
  },
  {
    kind: 'triangle',
    fill: 'var(--color-teal)',
    size: 'size-[70px]',
    position: '-top-[26px] -right-6',
  },
  {
    kind: 'diamond',
    fill: 'var(--color-yellow)',
    size: 'size-[68px]',
    position: '-top-6 -right-6',
  },
  {
    kind: 'pill',
    fill: 'var(--color-coral)',
    size: 'h-10 w-[84px]',
    position: '-top-[18px] -right-[34px]',
  },
];

/** Where each hero chip comes to rest around the photo. */
const SLOTS = [
  'top-[16%] -left-10',
  'top-[46%] -right-[52px]',
  'bottom-[20%] -left-[30px]',
  '-bottom-[18px] -right-5',
];

/**
 * About: the photo frame that collects the hero chips, and four chapters.
 * On large screens the section pins and scrolling steps through the chapters one at a time;
 * elsewhere all chapters are open and reveal as they scroll in.
 */
@Component({
  imports: [Shape, Reveal],
  selector: 'app-about',
  styleUrl: './about.css',
  templateUrl: './about.html',
  host: { class: 'block' },
})
export class About {
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly frameCell = viewChild.required<ElementRef<HTMLElement>>('frameCell');
  private readonly slotEls = viewChildren<ElementRef<HTMLElement>>('slot');
  private readonly chipEls = viewChildren<ElementRef<HTMLElement>>('chip');

  protected readonly chapters = ABOUT_CHAPTERS.map((c) => ({
    ...c,
    lead: toSegments(c.lead),
    more: toSegments(c.more),
  }));
  protected readonly chips = HERO_CHIPS.map((chip, i) => ({ ...chip, slot: SLOTS[i] }));
  protected readonly stickers = STICKERS;

  /** Pinned chapter mode (large screens with motion allowed). */
  protected readonly pinned = signal(false);
  protected readonly panelHeight = signal(900);
  /** The open chapter while pinned; -1 means every chapter is open. */
  protected readonly chapter = signal(-1);

  protected readonly shown = computed(() => Math.max(0, this.chapter()));
  protected readonly photoColor = computed(
    () => `color-mix(in srgb, ${this.chapters[this.shown()].color} 45%, var(--color-paper))`,
  );
  protected readonly counter = computed(() =>
    this.pinned() ? `0${this.chapter() + 1} / 0${this.chapters.length}` : '',
  );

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
      let reframe = 0;
      /** Chips fly from the hero (motion allowed and the screen is not very tall). */
      let fly = false;

      const paint = () => {
        const sy = viewport.scrollY;
        const chips = this.chipEls();
        this.chips.forEach((chip, i) => {
          const el = chips[i]?.nativeElement;
          if (el) el.style.transform = chipTransform(geometry[i] ?? null, sy, chip.r0, chip.r1);
        });
        if (this.pinned()) {
          const r = this.section().nativeElement.getBoundingClientRect();
          const p = pinProgress(r.top, r.height, win.innerHeight);
          this.chapter.set(
            Math.min(this.chapters.length - 1, Math.floor(p * this.chapters.length)),
          );
        }
      };

      const measureChips = () => {
        const sec = this.section().nativeElement;
        const anchors = doc.querySelectorAll<HTMLElement>('[data-chip-anchor]');
        const sy = viewport.scrollY;
        const secTop = sec.getBoundingClientRect().top + sy;
        geometry = fly
          ? this.slotEls().map((slot, i) => {
              const anchor = anchors[i];
              if (!anchor) return null;
              return chipGeometry(
                anchor.getBoundingClientRect(),
                slot.nativeElement.getBoundingClientRect(),
                sy,
                secTop,
                sec.offsetHeight,
                win.innerHeight,
              );
            })
          : [];
        paint();
      };

      const measure = () => {
        const w = win.innerWidth;
        const h = win.innerHeight;
        const reduced = motion.reduced();
        const pin = !reduced && w >= 960 && h >= 680 && h <= 1400;
        this.pinned.set(pin);
        this.panelHeight.set(h);
        this.chapter.set(pin ? 0 : -1);
        fly = !reduced && h <= 1400;
        // Let Angular apply the pinned layout before measuring the slots
        win.cancelAnimationFrame(frame);
        frame = win.requestAnimationFrame(() => {
          frame = win.requestAnimationFrame(measureChips);
        });
      };

      measure();
      doc.fonts?.ready.then(measure).catch(() => undefined);
      const offFrame = viewport.onFrame(paint);
      const offResize = viewport.onResize(measure);

      // The anchors and slots also move without a resize: the open chapter changes the photo
      // row's height (a reload halfway down opens a later chapter), and the hero settles its
      // height. Measure again whenever either box changes size.
      const observer = new ResizeObserver(() => {
        win.cancelAnimationFrame(reframe);
        reframe = win.requestAnimationFrame(measureChips);
      });
      observer.observe(this.frameCell().nativeElement);
      const hero = doc.getElementById('top');
      if (hero) observer.observe(hero);

      destroyRef.onDestroy(() => {
        offFrame();
        offResize();
        observer.disconnect();
        win.cancelAnimationFrame(frame);
        win.cancelAnimationFrame(reframe);
      });
    });
  }
}

import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';

const DOT_COLORS = ['bg-lilac', 'bg-yellow', 'bg-teal', 'bg-coral'];
const DOT_SHAPES = [
  'size-3 rounded-full',
  'h-2.5 w-5 rounded-full',
  'size-[11px] rotate-45 rounded-[2px]',
  'size-3 rounded-[3px]',
];

/**
 * One endlessly scrolling row of tool chips. The list is rendered twice so the loop is
 * seamless; the copy is hidden from assistive technology. The row stops while it is off
 * screen, and the parent pauses it on hover.
 */
@Component({
  selector: 'app-marquee-row',
  host: { class: 'block' },
  template: `
    <ul
      #track
      class="flex w-max gap-3.5 group-hover/marquee:[animation-play-state:paused]! motion-safe:animate-marquee"
      [attr.aria-label]="label()"
      [style.animation-duration.s]="duration()"
      [style.animation-direction]="reverse() ? 'reverse' : null"
    >
      @for (chip of chips(); track $index) {
        <li
          class="inline-flex items-center gap-3 rounded-full border-[1.5px] px-[26px] py-3.5 font-display text-[clamp(17px,1.6vw,22px)] font-bold whitespace-nowrap [font-stretch:108%]"
          [class]="filled() ? 'border-line bg-card' : 'border-ink'"
          [attr.aria-hidden]="chip.copy ? 'true' : null"
        >
          <span class="flex-none {{ chip.dot }}" aria-hidden="true"></span>{{ chip.name }}
        </li>
      }
    </ul>
  `,
})
export class MarqueeRow {
  readonly items = input.required<readonly string[]>();
  readonly label = input.required<string>();
  readonly filled = input(false, { transform: booleanAttribute });
  readonly reverse = input(false, { transform: booleanAttribute });
  readonly duration = input(48);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  protected readonly chips = computed(() => {
    const list = this.items();
    return [...list, ...list].map((name, i) => ({
      name,
      copy: i >= list.length,
      dot: `${DOT_SHAPES[i % 4]} ${DOT_COLORS[(i + 1) % 4]}`,
    }));
  });

  constructor() {
    const doc = inject(DOCUMENT);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let observer: IntersectionObserver | undefined;

    afterNextRender(() => {
      if (!doc.defaultView || typeof IntersectionObserver === 'undefined') return;
      const track = this.track().nativeElement;
      observer = new IntersectionObserver(([entry]) => {
        track.style.animationPlayState = entry?.isIntersecting ? '' : 'paused';
      });
      observer.observe(host);
    });

    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }
}

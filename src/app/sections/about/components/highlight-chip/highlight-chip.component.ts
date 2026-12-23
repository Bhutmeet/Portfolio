import { Component, computed, input } from '@angular/core';

import { ChipKind, HeroChip } from '../../about-chapters';

const FRAMES: Record<ChipKind, string> = {
  switch: 'flex items-center gap-3 rounded-full py-2 pr-2.5 pl-4.5',
  status: 'flex items-center gap-3 rounded-xl py-2 pr-2 pl-4',
  counter: 'flex items-center gap-3 rounded-2xl py-2 pr-2 pl-4',
  meter: 'block rounded-2xl px-4.5 pt-2.5 pb-3 ring-1 ring-paper/15',
};

/**
 * A highlight drawn as a small piece of interface. It is a picture of a control, not a control:
 * the working parts are hidden from screen readers and play once, `delay` seconds in.
 */
@Component({
  selector: 'app-highlight-chip',
  template: `
    <span
      class="text-[17px] leading-[1.15] font-extrabold whitespace-nowrap shadow-[0_12px_24px_-14px_rgba(27,25,21,.6)] {{
        frame()
      }}"
      [style.background]="chip().bg"
      [style.color]="chip().fg"
    >
      {{ chip().label }}
      @switch (chip().kind) {
        @case ('switch') {
          <span class="block w-10 rounded-full bg-night p-0.75" aria-hidden="true">
            <span
              class="block size-4.5 translate-x-4 rounded-full bg-paper intro-paused motion-safe:animate-chip-slide"
              [style.animation-delay.s]="delay()"
            ></span>
          </span>
        }
        @case ('status') {
          <span
            class="flex h-6 items-center gap-1.5 rounded-md bg-night px-2 text-[13px] text-paper"
            aria-hidden="true"
          >
            <span
              class="block size-2 rounded-full bg-teal intro-paused motion-safe:animate-chip-pop"
              [style.animation-delay.s]="delay()"
            ></span>
            <!-- Narrower screens have no room for this beside the headline -->
            <span class="max-lg:hidden">200 OK</span>
          </span>
        }
        @case ('counter') {
          <span
            class="flex h-6 items-start overflow-hidden rounded-lg bg-paper px-2 text-sm leading-6 text-night tabular-nums"
            aria-hidden="true"
          >
            +
            <span
              class="block -translate-y-1/2 intro-paused motion-safe:animate-chip-count"
              [style.animation-delay.s]="delay()"
            >
              <span class="block">0</span>
              <span class="block">1</span>
            </span>
          </span>
        }
        @case ('meter') {
          <!-- One block per year, the last one half full -->
          <span class="mt-2 grid grid-cols-4 gap-1" aria-hidden="true">
            @for (width of years; track $index) {
              <span class="block h-1.5 overflow-hidden rounded-full bg-paper/25">
                <span
                  class="block h-full origin-left bg-coral intro-paused motion-safe:animate-chip-fill"
                  [style.width.%]="width"
                  [style.animation-delay.s]="delay() + $index * 0.25"
                ></span>
              </span>
            }
          </span>
        }
      }
    </span>
  `,
  host: { class: 'block' },
})
export class HighlightChip {
  readonly chip = input.required<HeroChip>();
  readonly delay = input(0);

  protected readonly frame = computed(() => FRAMES[this.chip().kind]);
  protected readonly years = [100, 100, 100, 50];
}

import { Component, computed, input } from '@angular/core';

export type ShapeKind = 'star' | 'triangle' | 'pill' | 'diamond' | 'sparkle' | 'dashes' | 'arrow';

const VIEW_BOX: Record<ShapeKind, string> = {
  star: '0 0 100 100',
  triangle: '0 0 100 100',
  pill: '0 0 100 48',
  diamond: '0 0 100 100',
  sparkle: '0 0 40 40',
  dashes: '0 0 40 40',
  arrow: '0 0 160 160',
};

/**
 * The design's decorative shapes, always hidden from assistive technology.
 * Usage: <svg appShape kind="star" fill="var(--color-lilac)" width="56" height="56"></svg>
 */
@Component({
  selector: 'svg[appShape]',
  host: {
    'aria-hidden': 'true',
    focusable: 'false',
    '[attr.viewBox]': 'viewBox()',
  },
  template: `
    @switch (kind()) {
      @case ('star') {
        <svg:polygon
          points="50,4 61,38 97,38 68,59 79,94 50,73 21,94 32,59 3,38 39,38"
          stroke-linejoin="round"
          [attr.fill]="fill()"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
      @case ('triangle') {
        <svg:polygon
          points="50,12 92,86 8,86"
          stroke-linejoin="round"
          [attr.fill]="fill()"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
      @case ('pill') {
        <svg:rect
          x="2"
          y="2"
          width="96"
          height="44"
          rx="22"
          [attr.fill]="fill()"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
      @case ('diamond') {
        <svg:rect
          x="20"
          y="20"
          width="60"
          height="60"
          rx="10"
          transform="rotate(45 50 50)"
          [attr.fill]="fill()"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
      @case ('sparkle') {
        <svg:path
          d="M20 3 C21 15 25 19 37 20 C25 21 21 25 20 37 C19 25 15 21 3 20 C15 19 19 15 20 3Z"
          fill="none"
          stroke-linejoin="round"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
      @case ('dashes') {
        <svg:path
          d="M8 30 L18 22 M14 36 L26 33 M6 20 L13 18"
          fill="none"
          stroke-linecap="round"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
      @case ('arrow') {
        <svg:path
          class="intro-paused motion-safe:animate-draw motion-safe:[stroke-dasharray:420]"
          d="M24 16 C 86 0, 146 34, 112 64 C 86 88, 38 70, 60 104 C 74 126, 104 132, 124 144 M108 148 L124 144 L120 128"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
          [attr.stroke]="stroke()"
          [attr.stroke-width]="strokeWidth()"
        />
      }
    }
  `,
})
export class Shape {
  readonly kind = input.required<ShapeKind>();
  readonly fill = input('currentColor');
  readonly stroke = input('none');
  readonly strokeWidth = input<number | string>(0);

  protected readonly viewBox = computed(() => VIEW_BOX[this.kind()]);
}

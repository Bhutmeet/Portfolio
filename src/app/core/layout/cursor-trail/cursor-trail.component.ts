import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

import { Motion } from '../../motion/motion.service';

const TRAIL_LIFE_MS = 500;
const TRAIL_COLOURS = [
  [155, 135, 245],
  [43, 179, 163],
  [232, 105, 74],
  [242, 194, 48],
] as const;

interface Point {
  x: number;
  y: number;
  t: number;
}

/** Lilac at the tail, through teal and coral, to yellow at the head. */
function trailColour(along: number): string {
  const p = Math.max(0, Math.min(0.999, along)) * (TRAIL_COLOURS.length - 1);
  const i = Math.floor(p);
  const k = p - i;
  const a = TRAIL_COLOURS[i];
  const b = TRAIL_COLOURS[i + 1];
  const mix = (j: number) => Math.round(a[j] + (b[j] - a[j]) * k);
  return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
}

/** Mouse only, hidden over form fields. The loop stops once the trail is empty and still. */
@Component({
  selector: 'app-cursor-trail',
  template: `<canvas
    #canvas
    class="pointer-events-none fixed inset-x-0 top-0 z-90 h-screen w-full motion-reduce:hidden"
    aria-hidden="true"
  ></canvas>`,
})
export class CursorTrail {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const doc = inject(DOCUMENT);
    const motion = inject(Motion);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      const canvas = this.canvas().nativeElement;
      const ctx = canvas.getContext('2d');
      if (!win || !ctx || motion.reduced()) return;

      const points: Point[] = [];
      // The pointer, and the trail's head easing after it
      let pointerX = 0;
      let pointerY = 0;
      let headX = 0;
      let headY = 0;
      let pointerInPage = false;
      let overField = false;
      let sized = false;
      let frame = 0;
      let width = 0;
      let height = 0;

      const size = () => {
        const dpr = Math.min(2, win.devicePixelRatio || 1);
        width = win.innerWidth;
        height = win.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sized = true;
      };

      const draw = (now: number) => {
        frame = 0;
        if (!pointerInPage || overField) {
          headX = pointerX;
          headY = pointerY;
        } else {
          headX += (pointerX - headX) * 0.32;
          headY += (pointerY - headY) * 0.32;
          const last = points[points.length - 1];
          if (!last || Math.abs(last.x - headX) + Math.abs(last.y - headY) > 0.6) {
            points.push({ x: headX, y: headY, t: now });
          }
        }
        while (points.length && now - points[0].t > TRAIL_LIFE_MS) points.shift();

        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = 'round';
        const n = points.length;
        for (let i = 1; i < n; i++) {
          const a = points[i - 1];
          const b = points[i];
          const life = 1 - (now - b.t) / TRAIL_LIFE_MS;
          ctx.strokeStyle = trailColour(i / n);
          ctx.globalAlpha = Math.max(0, life);
          ctx.lineWidth = 3.2 * Math.max(0.15, life);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const settled = Math.abs(pointerX - headX) + Math.abs(pointerY - headY) < 0.5;
        if (n || !settled) frame = win.requestAnimationFrame(draw);
      };

      const wake = () => {
        if (!frame) frame = win.requestAnimationFrame(draw);
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        if (!sized) size();
        const target = e.target instanceof Element ? e.target : null;
        const nowOverField = !!target?.closest('input, textarea, select, [contenteditable="true"]');
        if (nowOverField && !overField) points.length = 0;
        overField = nowOverField;
        if (!pointerInPage) {
          headX = e.clientX;
          headY = e.clientY;
        }
        pointerX = e.clientX;
        pointerY = e.clientY;
        pointerInPage = true;
        wake();
      };
      const leave = () => {
        pointerInPage = false;
        wake();
      };
      const resize = () => {
        if (sized) size();
      };

      doc.addEventListener('pointermove', move, { passive: true });
      doc.documentElement.addEventListener('mouseleave', leave);
      win.addEventListener('resize', resize, { passive: true });

      destroyRef.onDestroy(() => {
        win.cancelAnimationFrame(frame);
        doc.removeEventListener('pointermove', move);
        doc.documentElement.removeEventListener('mouseleave', leave);
        win.removeEventListener('resize', resize);
      });
    });
  }
}

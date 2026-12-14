import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

import { Motion } from '../../motion/motion';

const LIFE = 500;
const COLOURS = [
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

/** Colour along the trail: lilac → teal → coral → yellow. */
function trailColour(f: number): string {
  const p = Math.max(0, Math.min(0.999, f)) * (COLOURS.length - 1);
  const i = Math.floor(p);
  const k = p - i;
  const a = COLOURS[i];
  const b = COLOURS[i + 1];
  const mix = (j: number) => Math.round(a[j] + (b[j] - a[j]) * k);
  return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
}

/**
 * A thin line that follows the mouse with a slight lag and fades within half a second.
 * Mouse input only, never over form fields, never with reduced motion. The drawing loop
 * stops whenever the trail is empty and the pointer is still.
 */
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
      const cv = this.canvas().nativeElement;
      const ctx = cv.getContext('2d');
      if (!win || !ctx || motion.reduced()) return;

      const points: Point[] = [];
      let tx = 0;
      let ty = 0;
      let hx = 0;
      let hy = 0;
      let on = false;
      let hidden = false;
      let ready = false;
      let raf = 0;
      let w = 0;
      let h = 0;

      const size = () => {
        const dpr = Math.min(2, win.devicePixelRatio || 1);
        w = win.innerWidth;
        h = win.innerHeight;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ready = true;
      };

      const draw = (now: number) => {
        raf = 0;
        if (!on || hidden) {
          hx = tx;
          hy = ty;
        } else {
          hx += (tx - hx) * 0.32;
          hy += (ty - hy) * 0.32;
          const last = points[points.length - 1];
          if (!last || Math.abs(last.x - hx) + Math.abs(last.y - hy) > 0.6) {
            points.push({ x: hx, y: hy, t: now });
          }
        }
        while (points.length && now - points[0].t > LIFE) points.shift();

        ctx.clearRect(0, 0, w, h);
        ctx.lineCap = 'round';
        const n = points.length;
        for (let i = 1; i < n; i++) {
          const a = points[i - 1];
          const b = points[i];
          const life = 1 - (now - b.t) / LIFE;
          ctx.strokeStyle = trailColour(i / n);
          ctx.globalAlpha = Math.max(0, life);
          ctx.lineWidth = 3.2 * Math.max(0.15, life);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const settled = Math.abs(tx - hx) + Math.abs(ty - hy) < 0.5;
        if (n || !settled) raf = win.requestAnimationFrame(draw);
      };

      const wake = () => {
        if (!raf) raf = win.requestAnimationFrame(draw);
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        if (!ready) size();
        const target = e.target instanceof Element ? e.target : null;
        const overField = !!target?.closest('input, textarea, select, [contenteditable="true"]');
        if (overField && !hidden) points.length = 0;
        hidden = overField;
        if (!on) {
          hx = e.clientX;
          hy = e.clientY;
        }
        tx = e.clientX;
        ty = e.clientY;
        on = true;
        wake();
      };
      const leave = () => {
        on = false;
        wake();
      };
      const resize = () => {
        if (ready) size();
      };

      doc.addEventListener('pointermove', move, { passive: true });
      doc.documentElement.addEventListener('mouseleave', leave);
      win.addEventListener('resize', resize, { passive: true });

      destroyRef.onDestroy(() => {
        win.cancelAnimationFrame(raf);
        doc.removeEventListener('pointermove', move);
        doc.documentElement.removeEventListener('mouseleave', leave);
        win.removeEventListener('resize', resize);
      });
    });
  }
}

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';

type FrameListener = () => void;

/**
 * One passive scroll listener and one resize listener for the whole page.
 * Scroll-linked effects subscribe with onFrame(); callbacks run once per animation frame
 * after a scroll or resize, so every effect reads layout in the same frame.
 *
 * scrollY is a plain getter (not a signal) so scrolling never triggers change detection;
 * only threshold-style state such as `scrolled` is a signal.
 */
@Service()
export class Viewport {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly listeners = new Set<FrameListener>();
  private resizeListeners = new Set<FrameListener>();
  private frame = 0;
  private resized = false;

  /** Viewport size, updated on resize. */
  readonly width = signal(1440);
  readonly height = signal(900);
  /** The page has scrolled past the top (header gets its frosted background). */
  readonly scrolled = signal(false);

  constructor() {
    const win = this.doc.defaultView;
    if (!this.browser || !win) return;
    this.measure();
    win.addEventListener('scroll', () => this.schedule(), { passive: true });
    win.addEventListener(
      'resize',
      () => {
        this.resized = true;
        this.schedule();
      },
      { passive: true },
    );
  }

  get scrollY(): number {
    return this.doc.defaultView?.scrollY ?? 0;
  }

  /** Run `fn` on every scroll/resize frame. Returns an unsubscribe function. */
  onFrame(fn: FrameListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Run `fn` after the viewport is resized (before frame listeners). */
  onResize(fn: FrameListener): () => void {
    this.resizeListeners.add(fn);
    return () => this.resizeListeners.delete(fn);
  }

  /** Ask for a frame without a scroll event (for example after measuring). */
  schedule(): void {
    const win = this.doc.defaultView;
    if (!win || this.frame) return;
    this.frame = win.requestAnimationFrame(() => {
      this.frame = 0;
      if (this.resized) {
        this.resized = false;
        this.measure();
        this.resizeListeners.forEach((fn) => fn());
      }
      this.scrolled.set(this.scrollY > 24);
      this.listeners.forEach((fn) => fn());
    });
  }

  private measure(): void {
    const win = this.doc.defaultView;
    if (!win) return;
    this.width.set(win.innerWidth);
    this.height.set(win.innerHeight);
    this.scrolled.set(win.scrollY > 24);
  }
}

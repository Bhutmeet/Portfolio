import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';

type Listener = () => void;

/**
 * One scroll and one resize listener for the whole page; subscribers run together once per
 * animation frame. scrollY is a getter, not a signal, so scrolling never runs change detection.
 */
@Service()
export class Viewport {
  private readonly doc = inject(DOCUMENT);
  private readonly frameListeners = new Set<Listener>();
  private readonly resizeListeners = new Set<Listener>();
  private frame = 0;
  private resized = false;

  /** Past the top of the page: the header turns into a frosted pill. */
  readonly scrolled = signal(false);

  constructor() {
    const win = this.doc.defaultView;
    if (!isPlatformBrowser(inject(PLATFORM_ID)) || !win) return;
    this.scrolled.set(win.scrollY > 24);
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

  /** Returns an unsubscribe function. */
  onFrame(fn: Listener): () => void {
    this.frameListeners.add(fn);
    return () => this.frameListeners.delete(fn);
  }

  /** Runs before the frame listeners of the same frame. Returns an unsubscribe function. */
  onResize(fn: Listener): () => void {
    this.resizeListeners.add(fn);
    return () => this.resizeListeners.delete(fn);
  }

  private schedule(): void {
    const win = this.doc.defaultView;
    if (!win || this.frame) return;
    this.frame = win.requestAnimationFrame(() => {
      this.frame = 0;
      if (this.resized) {
        this.resized = false;
        this.resizeListeners.forEach((fn) => fn());
      }
      this.scrolled.set(this.scrollY > 24);
      this.frameListeners.forEach((fn) => fn());
    });
  }
}

/** Clamp a number to the 0..1 range. */
export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

/** Clamp a number to [min, max]. */
export const clamp = (x: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, x));

/** Cubic ease-in-out. */
export const easeInOut = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/** Ease-out with a slight overshoot ("back"). */
export const easeOutBack = (x: number): number => {
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** Linear interpolation. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Progress of a section scrolled through a pinned span (0 at the top, 1 when fully scrolled). */
export const pinProgress = (top: number, height: number, viewportHeight: number): number => {
  const span = height - viewportHeight;
  return span > 0 ? clamp01(-top / span) : 0;
};

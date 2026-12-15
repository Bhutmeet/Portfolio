export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

export const clamp = (x: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, x));

export const easeInOut = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/** Ease-out that overshoots slightly, then settles. */
export const easeOutBack = (x: number): number => {
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** 0 when a pinned section's top reaches the viewport top, 1 when its bottom does. */
export const pinProgress = (top: number, height: number, viewportHeight: number): number => {
  const span = height - viewportHeight;
  return span > 0 ? clamp01(-top / span) : 0;
};

import { clamp, clamp01, easeInOut } from '../../core/motion/easing';

/** Where a chip starts relative to its resting slot, and over how much scroll it travels. */
export interface ChipGeometry {
  /** Offset from the slot to the hero anchor, in px. */
  dx: number;
  dy: number;
  /** Scale at the start of the flight. */
  s0: number;
  /** Scroll distance over which the chip flies home, in px. */
  end: number;
}

/**
 * Measure a chip's flight. `slot` and `anchor` are viewport rects; `sectionTop` is the About
 * section's top in document coordinates. When the section is pinned and already stuck, the
 * slot sits `stuck` px lower in the document than it will while the chip is flying.
 */
export function chipGeometry(
  anchor: Pick<DOMRect, 'left' | 'top'>,
  slot: Pick<DOMRect, 'left' | 'top'>,
  scrollY: number,
  sectionTop: number,
  sectionHeight: number,
  viewportHeight: number,
): ChipGeometry {
  const stuck = clamp(scrollY - sectionTop, 0, Math.max(0, sectionHeight - viewportHeight));
  return {
    dx: anchor.left - slot.left,
    dy: anchor.top - slot.top + stuck,
    s0: 0.94,
    end: Math.max(200, sectionTop),
  };
}

/**
 * The chip's transform at a scroll position: it starts at the hero anchor and eases into its
 * slot, turning from r0 to r1 degrees. Without geometry (reduced motion, very tall screens)
 * the chip simply rests in its slot.
 */
export function chipTransform(
  geo: ChipGeometry | null,
  scrollY: number,
  r0: number,
  r1: number,
): string {
  if (!geo) return `rotate(${r1}deg)`;
  const e = easeInOut(clamp01(scrollY / geo.end));
  const scale = geo.s0 + (1 - geo.s0) * e;
  return (
    `translate(${(geo.dx * (1 - e)).toFixed(1)}px, ${(geo.dy * (1 - e)).toFixed(1)}px) ` +
    `rotate(${(r0 + (r1 - r0) * e).toFixed(2)}deg) scale(${scale.toFixed(3)})`
  );
}

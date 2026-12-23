import { clamp, clamp01, easeInOut } from '../../core/motion/easing';

const START_SCALE = 0.94;

export interface ChipGeometry {
  /** Offset from the slot to the hero anchor, in px. */
  dx: number;
  dy: number;
  /** Scroll distance over which the chip flies home, in px. */
  end: number;
}

/**
 * `anchor` and `slot` are viewport rects; `sectionTop` is in document coordinates. `pinLength` is
 * how far the section stays pinned, 0 when it does not pin. When the pinned section is already
 * stuck, the slot sits `stuck` px lower than it will mid-flight.
 */
export function chipGeometry(
  anchor: Pick<DOMRect, 'left' | 'top'>,
  slot: Pick<DOMRect, 'left' | 'top'>,
  scrollY: number,
  sectionTop: number,
  pinLength: number,
): ChipGeometry {
  const stuck = clamp(scrollY - sectionTop, 0, pinLength);
  return {
    dx: anchor.left - slot.left,
    dy: anchor.top - slot.top + stuck,
    end: Math.max(200, sectionTop),
  };
}

/** Eases from the hero anchor into the slot, turning from r0 to r1 degrees. No geometry: at rest. */
export function chipTransform(
  geo: ChipGeometry | null,
  scrollY: number,
  r0: number,
  r1: number,
): string {
  if (!geo) return `rotate(${r1}deg)`;
  const e = easeInOut(clamp01(scrollY / geo.end));
  const scale = START_SCALE + (1 - START_SCALE) * e;
  return (
    `translate(${(geo.dx * (1 - e)).toFixed(1)}px, ${(geo.dy * (1 - e)).toFixed(1)}px) ` +
    `rotate(${(r0 + (r1 - r0) * e).toFixed(2)}deg) scale(${scale.toFixed(3)})`
  );
}

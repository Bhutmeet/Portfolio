import { clamp01, easeInOut, easeOutBack } from '../../motion/easing';

export const LOADER_LETTERS = ['M', 'E', 'E', 'T', 'B', 'H', 'U', 'T'] as const;

/** In ms from the start. A skip or a repeat visit starts at `settle`. */
export const LOADER_TIME = {
  settle: 3450,
  release: 4500,
  end: 4980,
} as const;

type Letter = (typeof LOADER_LETTERS)[number];
const ASPECT: Record<Letter, number> = { M: 0.8, E: 0.52, T: 0.52, B: 0.57, H: 0.6, U: 0.58 };

/** [time, top row's share of the height]: the two rows trade height on these keys. */
const SPLIT_KEYS: readonly (readonly [number, number])[] = [
  [0, 0.76],
  [540, 0.76],
  [940, 0.27],
  [1330, 0.27],
  [1690, 0.68],
  [2060, 0.68],
  [2440, 0.35],
  [2840, 0.35],
  [3140, 0.5],
];

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LoaderFrame {
  letters: Box[];
  /** 0..1 */
  wipe: number;
  /** 0..1 */
  bar: number;
  opacity: number;
}

function topRowShareAt(t: number): number {
  for (let k = 0; k < SPLIT_KEYS.length - 1; k++) {
    const [t0, v0] = SPLIT_KEYS[k];
    const [t1, v1] = SPLIT_KEYS[k + 1];
    if (t <= t1) return v0 + (v1 - v0) * easeInOut(clamp01((t - t0) / (t1 - t0)));
  }
  return SPLIT_KEYS[SPLIT_KEYS.length - 1][1];
}

/**
 * The loader at time `t` (ms) in a `width` × `height` box, timed against the design:
 * 0–450 letters rise; 0–3200 the rows trade height while a width bulge travels each row;
 * 0–3000 the bar fills; 3450–4300 letters fly into one line; 3800–4420 the panel wipes up;
 * 4500–4950 the loader fades out.
 */
export function loaderFrame(t: number, width: number, height: number): LoaderFrame {
  const pad = Math.max(14, Math.min(24, width * 0.02));
  const gap = width < 700 ? 8 : 12;
  const word = width * 0.04;

  const split = topRowShareAt(t);
  const avail = height - 2 * pad - gap;
  const rows = [
    { bottom: pad + split * avail, h: split * avail },
    { bottom: height - pad, h: (1 - split) * avail },
  ];

  // The bulge travels steadily, then slows to a stop by 3.3s
  const bulgeT = Math.min(t, 3300);
  const travel =
    bulgeT <= 2600
      ? bulgeT / 2500
      : 2600 / 2500 + (bulgeT - 2600) / 2500 - (bulgeT - 2600) ** 2 / (2 * 700 * 2500);
  const bulgeSize = easeInOut(clamp01((t - 120) / 760));

  const grid: Box[] = [];
  for (const r of [0, 1]) {
    const n = 4;
    const phase = (travel * n + (r ? 1.7 : -0.4)) % n;
    const weights = [0, 1, 2, 3].map((j) => {
      let d = Math.abs(j + 0.5 - phase);
      d = Math.min(d, n - d);
      return ASPECT[LOADER_LETTERS[r * 4 + j]] * (0.2 + bulgeSize * Math.exp(-(d * d) / 1.28));
    });
    const sum = weights.reduce((s, v) => s + v, 0);
    const usable = width - 2 * pad - 3 * gap;
    let x = pad;
    weights.forEach((wt, j) => {
      const g = r * 4 + j;
      const w = (usable * wt) / sum;
      const h = rows[r].h * easeOutBack(clamp01((t - g * 45) / 420));
      grid[g] = { x, y: rows[r].bottom - h, w, h };
      x += w + gap;
    });
  }

  // One line: letters at their natural proportions, a word gap between MEET and BHUT
  const lineH =
    (width - 2 * pad - 7 * gap - word) / LOADER_LETTERS.reduce((s, c) => s + ASPECT[c], 0);
  let lineX = pad;
  const letters = LOADER_LETTERS.map((c, g) => {
    const lw = ASPECT[c] * lineH;
    const e = easeInOut(clamp01((t - LOADER_TIME.settle - g * 35) / 760));
    const a = grid[g];
    const box = {
      x: a.x + (lineX - a.x) * e,
      y: a.y + ((height - lineH) / 2 - a.y) * e,
      w: Math.max(0, a.w + (lw - a.w) * e),
      h: Math.max(0, a.h + (lineH - a.h) * e),
    };
    lineX += lw + gap + (g === 3 ? word : 0);
    return box;
  });

  return {
    letters,
    wipe: easeInOut(clamp01((t - 3800) / 620)),
    bar: easeInOut(clamp01(t / 3000)),
    opacity: 1 - easeInOut(clamp01((t - LOADER_TIME.release) / 450)),
  };
}

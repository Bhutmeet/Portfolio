import { clamp01, easeInOut, easeOutBack } from '../../motion/easing';

export const LOADER_LETTERS = ['M', 'E', 'E', 'T', 'B', 'H', 'U', 'T'] as const;

/** In ms from the start. A skip or a repeat visit starts at `settle`. */
export const LOADER_TIME = {
  settle: 1100,
  release: 1750,
  end: 2050,
} as const;

type Letter = (typeof LOADER_LETTERS)[number];
const ASPECT: Record<Letter, number> = { M: 0.8, E: 0.52, T: 0.52, B: 0.57, H: 0.6, U: 0.58 };

/** [time, top row's share of the height]: the two rows trade height once, then level out. */
const SPLIT_KEYS: readonly (readonly [number, number])[] = [
  [0, 0.72],
  [350, 0.72],
  [780, 0.32],
  [1100, 0.5],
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
 * The loader at time `t` (ms) in a `width` × `height` box:
 * 0–590 letters rise; 350–1100 the rows trade height while a width bulge travels each row;
 * 0–1050 the bar fills; 1100–1760 letters fly into one line; 1330–1730 the panel wipes up;
 * 1750–2030 the loader fades out.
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

  // The bulge covers just under half a row, slowing to a stop as the letters line up
  const travel = 0.45 * (1 - (1 - clamp01(t / LOADER_TIME.settle)) ** 2);
  const bulgeSize = easeInOut(clamp01((t - 80) / 450));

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
      const h = rows[r].h * easeOutBack(clamp01((t - g * 30) / 380));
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
    const e = easeInOut(clamp01((t - LOADER_TIME.settle - g * 20) / 520));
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
    wipe: easeInOut(clamp01((t - 1330) / 400)),
    bar: easeInOut(clamp01(t / 1050)),
    opacity: 1 - easeInOut(clamp01((t - LOADER_TIME.release) / 280)),
  };
}

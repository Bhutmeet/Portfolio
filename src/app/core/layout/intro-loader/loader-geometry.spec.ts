import { LOADER_TIME, loaderFrame } from './loader-geometry';

describe('loader geometry', () => {
  const W = 1440;
  const H = 900;

  it('starts with the panel up, an empty bar and no letters', () => {
    const f = loaderFrame(0, W, H);
    expect(f.wipe).toBe(0);
    expect(f.bar).toBe(0);
    expect(f.opacity).toBe(1);
    f.letters.forEach((l) => expect(l.h).toBe(0));
  });

  it('fills the bar by 3s', () => {
    expect(loaderFrame(3000, W, H).bar).toBe(1);
    expect(loaderFrame(1500, W, H).bar).toBeCloseTo(0.5, 5);
  });

  it('keeps every letter inside the box while the rows trade height', () => {
    for (const t of [200, 900, 1700, 2500, 3200]) {
      loaderFrame(t, W, H).letters.forEach((l) => {
        expect(l.x).toBeGreaterThanOrEqual(0);
        expect(l.x + l.w).toBeLessThanOrEqual(W);
        expect(l.y + l.h).toBeLessThanOrEqual(H + 0.01);
      });
    }
  });

  it('settles into one centred line that spans the width', () => {
    const { letters } = loaderFrame(LOADER_TIME.settle + 1100, W, H);
    const h = letters[0].h;
    letters.forEach((l) => {
      expect(l.h).toBeCloseTo(h, 5);
      expect(l.y).toBeCloseTo((H - h) / 2, 5);
    });
    const pad = Math.max(14, Math.min(24, W * 0.02));
    expect(letters[0].x).toBeCloseTo(pad, 5);
    const last = letters[letters.length - 1];
    expect(last.x + last.w).toBeCloseTo(W - pad, 5);
  });

  it('wipes the panel, then fades out by the end', () => {
    expect(loaderFrame(4420, W, H).wipe).toBe(1);
    expect(loaderFrame(LOADER_TIME.release, W, H).opacity).toBe(1);
    expect(loaderFrame(4950, W, H).opacity).toBe(0);
  });
});

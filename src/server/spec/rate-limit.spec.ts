import { createRateLimiter } from '../rate-limit';

describe('rate limiter', () => {
  it('allows five notes per window, then blocks with a retry time', () => {
    let t = 0;
    const limiter = createRateLimiter({ now: () => t });
    for (let i = 0; i < 5; i++) expect(limiter.hit('1.2.3.4').allowed).toBe(true);
    t = 60_000;
    expect(limiter.hit('1.2.3.4')).toEqual({ allowed: false, retryAfter: 840 });
  });

  it('counts each visitor separately', () => {
    const limiter = createRateLimiter({ limit: 1, now: () => 0 });
    expect(limiter.hit('a').allowed).toBe(true);
    expect(limiter.hit('b').allowed).toBe(true);
    expect(limiter.hit('a').allowed).toBe(false);
  });

  it('starts over after the window', () => {
    let t = 0;
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, now: () => t });
    limiter.hit('a');
    expect(limiter.hit('a').allowed).toBe(false);
    t = 1000;
    expect(limiter.hit('a').allowed).toBe(true);
  });

  it('forgets visitors whose window is over', () => {
    let t = 0;
    const limiter = createRateLimiter({ windowMs: 1000, now: () => t });
    for (let i = 0; i < 500; i++) limiter.hit(`visitor-${i}`);
    expect(limiter.size).toBe(500);

    t = 1000;
    limiter.hit('newcomer');
    expect(limiter.size).toBe(1);
  });

  it('keeps visitors whose window is still running', () => {
    let t = 0;
    const limiter = createRateLimiter({ windowMs: 1000, now: () => t });
    limiter.hit('early');
    t = 500;
    limiter.hit('later');

    t = 1000;
    limiter.hit('latest');
    expect(limiter.size).toBe(2);
  });

  it('still starts a fresh window if the clock jumps backwards', () => {
    let t = 5000;
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, now: () => t });
    limiter.hit('runs-until-6000');
    t = 0;
    limiter.hit('a'); // runs until 1000, but sits behind a later bucket, so cleanup stops early
    t = 1000;
    expect(limiter.hit('a').allowed).toBe(true);
  });
});

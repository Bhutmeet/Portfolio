import { createRateLimiter, visitorKey } from '../rate-limit';

describe('visitor key', () => {
  it('keeps IPv4 addresses as they are', () => {
    expect(visitorKey('203.0.113.7')).toBe('203.0.113.7');
    expect(visitorKey('::ffff:203.0.113.7')).toBe('::ffff:203.0.113.7');
  });

  it('counts IPv6 by its /64 network', () => {
    const key = visitorKey('2001:db8:1:2:aaaa:bbbb:cccc:dddd');
    expect(key).toBe('2001:db8:1:2::/64');
    expect(visitorKey('2001:DB8:1:2::1')).toBe(key);
    expect(visitorKey('2001:db8:1:3::1')).not.toBe(key);
  });

  it('expands shortened IPv6 before taking the prefix', () => {
    expect(visitorKey('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(visitorKey('::1')).toBe('0:0:0:0::/64');
    expect(visitorKey('fe80::1%eth0')).toBe('fe80:0:0:0::/64');
  });
});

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

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the window resets (0 when allowed). */
  retryAfter: number;
}

export interface RateLimiter {
  hit(key: string): RateLimitResult;
}

interface Window {
  count: number;
  resetAt: number;
}

/**
 * Fixed-window limit per key (the visitor's IP), kept in memory. It resets when the server
 * restarts and is per instance on serverless hosting, which is enough to stop a script
 * from flooding the inbox.
 */
export function createRateLimiter({
  limit = 5,
  windowMs = 15 * 60_000,
  now = Date.now,
}: { limit?: number; windowMs?: number; now?: () => number } = {}): RateLimiter {
  const windows = new Map<string, Window>();

  const sweep = (t: number) => {
    for (const [key, w] of windows) if (w.resetAt <= t) windows.delete(key);
  };

  return {
    hit(key) {
      const t = now();
      if (windows.size > 1000) sweep(t);
      let w = windows.get(key);
      if (!w || w.resetAt <= t) {
        w = { count: 0, resetAt: t + windowMs };
        windows.set(key, w);
      }
      w.count++;
      return w.count <= limit
        ? { allowed: true, retryAfter: 0 }
        : { allowed: false, retryAfter: Math.ceil((w.resetAt - t) / 1000) };
    },
  };
}

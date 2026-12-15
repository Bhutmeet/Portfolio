import type { RateLimiter } from './contact.model';

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Fixed-window limit per visitor IP, kept in memory. It resets when the server restarts and
 * is per instance on serverless hosting, which is enough to stop a script flooding the inbox.
 *
 * Every bucket lasts the same time and new buckets go to the end of the Map, so the Map
 * stays oldest-first and cleanup can stop at the first bucket that is still running.
 */
export function createRateLimiter({
  limit = 5,
  windowMs = 15 * 60_000,
  now = Date.now,
}: { limit?: number; windowMs?: number; now?: () => number } = {}): RateLimiter & {
  readonly size: number;
} {
  const buckets = new Map<string, Bucket>();

  const dropExpired = (currentTime: number) => {
    for (const [ip, bucket] of buckets) {
      if (bucket.resetAt > currentTime) break;
      buckets.delete(ip);
    }
  };

  return {
    get size() {
      return buckets.size;
    },

    hit(ip) {
      const currentTime = now();
      dropExpired(currentTime);

      let bucket = buckets.get(ip);
      if (!bucket || bucket.resetAt <= currentTime) {
        buckets.delete(ip);
        bucket = { count: 0, resetAt: currentTime + windowMs };
        buckets.set(ip, bucket);
      }

      bucket.count++;

      if (bucket.count <= limit) return { allowed: true, retryAfter: 0 };
      const secondsLeft = Math.ceil((bucket.resetAt - currentTime) / 1000);
      return { allowed: false, retryAfter: secondsLeft };
    },
  };
}

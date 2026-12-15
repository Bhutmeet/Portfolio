import type { Bucket, RateLimiter } from './contact.model';

/**
 * Fixed-window limit per visitor IP, kept in memory. It resets when the server restarts and
 * is per instance on serverless hosting, which is enough to stop a script flooding the inbox.
 *
 * Every bucket lasts the same time and new buckets go to the end of the Map, so the Map
 * stays oldest-first and cleanup can stop at the first bucket that is still running.
 */
/**
 * The key a visitor is counted under. An IPv6 user usually owns a whole /64 network and can
 * rotate addresses inside it, so IPv6 is counted by that prefix.
 */
export function visitorKey(ip: string): string {
  const address = ip.split('%')[0].toLowerCase();
  if (!address.includes(':') || address.startsWith('::ffff:')) return address;

  const [head, tail = ''] = address.split('::');
  const headGroups = head ? head.split(':') : [];
  const tailGroups = tail ? tail.split(':') : [];
  const zeros = Array<string>(Math.max(0, 8 - headGroups.length - tailGroups.length)).fill('0');
  const groups = [...headGroups, ...zeros, ...tailGroups];

  return `${groups.slice(0, 4).join(':')}::/64`;
}

export function createRateLimiter({
  limit = 5,
  windowMs = 15 * 60_000,
  now = () => performance.now(),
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

import { contactNoteSchema, isHoneypotFilled } from './contact-schema';
import type { NoteMailer } from './mailer';
import type { RateLimiter } from './rate-limit';

export type ContactError = 'forbidden' | 'rate-limited' | 'invalid' | 'unavailable' | 'failed';

export interface ContactRequest {
  body: unknown;
  ip: string;
  origin: string | undefined;
}

export interface ContactResponse {
  status: number;
  body: { ok: true } | { ok: false; error: ContactError; fields?: string[] };
  headers?: Record<string, string>;
}

export interface ContactDeps {
  allowedOrigins: readonly string[];
  limiter: RateLimiter;
  /** null when email sending is not configured. */
  mailer: NoteMailer | null;
  /** Error codes only; never the note's contents. */
  log?: (code: string) => void;
}

const fail = (status: number, error: ContactError, fields?: string[]): ContactResponse => ({
  status,
  body: fields ? { ok: false, error, fields } : { ok: false, error },
});

/**
 * Handles one contact note, independent of the web framework (Express now, a serverless
 * function later). Checks run cheapest first: origin, rate limit, honeypot, validation,
 * then sending.
 */
export async function handleContact(
  req: ContactRequest,
  deps: ContactDeps,
): Promise<ContactResponse> {
  if (!req.origin || !deps.allowedOrigins.includes(req.origin)) return fail(403, 'forbidden');

  const limit = deps.limiter.hit(req.ip);
  if (!limit.allowed) {
    return { ...fail(429, 'rate-limited'), headers: { 'Retry-After': String(limit.retryAfter) } };
  }

  // Bots that fill the hidden field get a normal answer, so they learn nothing
  if (isHoneypotFilled(req.body)) return { status: 200, body: { ok: true } };

  const parsed = contactNoteSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((issue) => String(issue.path[0] ?? '')))];
    return fail(400, 'invalid', fields.filter(Boolean));
  }

  if (!deps.mailer) {
    deps.log?.('not-configured');
    return fail(503, 'unavailable');
  }

  try {
    await deps.mailer.send(parsed.data);
    return { status: 200, body: { ok: true } };
  } catch (err) {
    const code = (err as { code?: unknown } | null)?.code;
    deps.log?.(typeof code === 'string' ? code : 'send-failed');
    return fail(502, 'failed');
  }
}

import type { ContactDeps, ContactError, ContactRequest, ContactResponse } from './contact.model';
import { contactNoteSchema, isHoneypotFilled } from './contact-schema';

const fail = (status: number, error: ContactError, fields?: string[]): ContactResponse => ({
  status,
  body: fields ? { ok: false, error, fields } : { ok: false, error },
});

/** Framework-free so a serverless function can reuse it. Checks run cheapest first. */
export async function handleContact(
  req: ContactRequest,
  deps: ContactDeps,
): Promise<ContactResponse> {
  if (!req.origin || !deps.allowedOrigins.includes(req.origin)) return fail(403, 'forbidden');

  const rateLimit = deps.limiter.hit(req.ip);
  if (!rateLimit.allowed) {
    const headers = { 'Retry-After': String(rateLimit.retryAfter) };
    return { ...fail(429, 'rate-limited'), headers };
  }

  // Bots that fill the hidden field get a normal answer, so they learn nothing
  if (isHoneypotFilled(req.body)) return { status: 200, body: { ok: true } };

  const parsed = contactNoteSchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldNames = parsed.error.issues.map((issue) => String(issue.path[0] ?? ''));
    const invalidFields = [...new Set(fieldNames)].filter(Boolean);
    return fail(400, 'invalid', invalidFields);
  }

  if (!deps.mailer) {
    deps.log?.('not-configured');
    return fail(503, 'unavailable');
  }

  try {
    await deps.mailer.send(parsed.data);
    return { status: 200, body: { ok: true } };
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    deps.log?.(typeof code === 'string' ? code : 'send-failed');
    return fail(502, 'failed');
  }
}

import type { ContactNote } from './contact-schema';

/** Sends a validated note to Meet. */
export interface NoteMailer {
  send(note: ContactNote): Promise<void>;
}

export interface ResendConfig {
  apiKey: string;
  /** Without a verified domain, Resend only delivers to the account's own address. */
  to: string;
  from: string;
}

const RESEND_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim();

/** Subject line; starts with [Portfolio] so the notes are easy to find and filter. */
export const noteSubject = (note: ContactNote) =>
  `[Portfolio] Note from ${oneLine(note.name)}: ${note.topic}`;

/** Plain-text body (no HTML, so nothing a visitor types can be rendered as markup). */
export const noteText = (note: ContactNote) =>
  [
    'New note from your portfolio',
    '',
    `Name:  ${note.name}`,
    `Email: ${note.email}`,
    `About: ${note.topic}`,
    '',
    'Message:',
    note.message || '(no message)',
    '',
    '---',
    `Reply to this email to answer ${oneLine(note.name)} directly.`,
  ].join('\n');

/** An error that carries only a short code, safe to log (never the note or Resend's reply). */
class SendError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

/** Resend's REST API. The key can only send mail; it gives no access to any inbox. */
export function createResendMailer(
  config: ResendConfig,
  fetchFn: typeof fetch = fetch,
): NoteMailer {
  return {
    async send(note) {
      let res: Response;
      try {
        res = await fetchFn(RESEND_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: config.from,
            to: [config.to],
            // The bare address: a visitor's name could break the header
            reply_to: note.email,
            subject: noteSubject(note),
            text: noteText(note),
          }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
      } catch (err) {
        throw new SendError((err as Error | null)?.name === 'TimeoutError' ? 'timeout' : 'network');
      }
      if (!res.ok) throw new SendError(`resend-${res.status}`);
    },
  };
}

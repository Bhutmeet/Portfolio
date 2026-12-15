import type { ContactNote, NoteMailer, ResendConfig } from './contact.model';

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
  fetchImpl: typeof fetch = fetch,
): NoteMailer {
  return {
    async send(note) {
      let response: Response;
      try {
        response = await fetchImpl(RESEND_URL, {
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
      } catch (error) {
        throw new SendError(
          (error as Error | null)?.name === 'TimeoutError' ? 'timeout' : 'network',
        );
      }
      // Release the connection; the reply's content is never needed
      await response.body?.cancel().catch(() => undefined);
      if (!response.ok) throw new SendError(`resend-${response.status}`);
    },
  };
}

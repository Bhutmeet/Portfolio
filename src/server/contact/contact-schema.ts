import { z } from 'zod';

import {
  EMAIL_PATTERN,
  NOTE_LIMITS,
  TOPICS,
} from '../../app/features/contact/components/contact-note/note-rules';

/** No control characters (they could break the email's subject line). */
const SINGLE_LINE = /^[^\p{Cc}]*$/u;

/**
 * What the server accepts from the contact note. Mirrors the form's rules, so a note that
 * passes in the browser passes here. The honeypot is checked separately, before parsing.
 */
export const contactNoteSchema = z.object({
  name: z.string().trim().min(1).max(NOTE_LIMITS.name).regex(SINGLE_LINE),
  email: z.string().trim().max(NOTE_LIMITS.email).regex(EMAIL_PATTERN).regex(SINGLE_LINE),
  topic: z.enum(TOPICS),
  message: z.string().trim().max(NOTE_LIMITS.message).default(''),
  company: z.string().optional(),
});

export type ContactNote = z.infer<typeof contactNoteSchema>;

/** The honeypot field is filled: almost certainly a bot. */
export function isHoneypotFilled(body: unknown): boolean {
  if (typeof body !== 'object' || body === null || !('company' in body)) return false;
  const company = (body as { company: unknown }).company;
  return typeof company === 'string' && company.trim() !== '';
}

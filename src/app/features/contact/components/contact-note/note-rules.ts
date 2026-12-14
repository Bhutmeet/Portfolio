/** The contact note's model. `company` is a honeypot kept for the later server hand-off. */
export interface Note {
  name: string;
  email: string;
  topic: string;
  message: string;
  company: string;
}

export const TOPICS = [
  'a full-stack role',
  'a frontend role',
  'a freelance project',
  'just saying hi',
] as const;

/** Shared with the server's contact schema, so both sides accept the same notes. */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NOTE_LIMITS = { name: 100, email: 254, message: 2000 } as const;

export const isNameValid = (name: string): boolean => name.trim().length > 0;
export const isEmailValid = (email: string): boolean => EMAIL_PATTERN.test(email.trim());

/** One message covering whatever is wrong, in the design's words. */
export function noteError(nameBad: boolean, emailBad: boolean): string {
  if (nameBad && emailBad) {
    return 'Add your name and a full email address (with an @ and a domain), then send again.';
  }
  if (nameBad) return 'Add your name so I know who is writing.';
  if (emailBad) {
    return 'That email looks incomplete. Check it has an @ and a domain, like you@company.com.';
  }
  return '';
}

/** A mailto: link that opens the visitor's email app with the note filled in. */
export function buildMailto(to: string, note: Note): string {
  const name = note.name.trim();
  const email = note.email.trim();
  const subject = `Hello from ${name || 'your portfolio'}`;
  const body =
    `Hi Meet,\n\nMy name is ${name}${email ? ` (${email})` : ''}, ` +
    `and I'm reaching out about ${note.topic}.\n\n${note.message.trim()}\n`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

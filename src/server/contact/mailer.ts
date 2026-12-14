import { createTransport } from 'nodemailer';

import type { ContactNote } from './contact-schema';

/** Sends a validated note to Meet. */
export interface NoteMailer {
  send(note: ContactNote): Promise<void>;
}

export interface GmailConfig {
  user: string;
  appPassword: string;
  to: string;
}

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

/** Gmail over SMTP with an App Password. The connection is created on first use. */
export function createGmailMailer(config: GmailConfig): NoteMailer {
  let transport: ReturnType<typeof createTransport> | undefined;

  return {
    async send(note) {
      transport ??= createTransport({
        service: 'gmail',
        auth: { user: config.user, pass: config.appPassword },
      });
      await transport.sendMail({
        from: { name: "Meet's portfolio", address: config.user },
        to: config.to,
        replyTo: { name: oneLine(note.name), address: note.email },
        subject: noteSubject(note),
        text: noteText(note),
      });
    },
  };
}

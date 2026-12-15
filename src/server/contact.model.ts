import type { z } from 'zod';

import type { contactNoteSchema } from './contact-schema';

/** A note that passed the schema. */
export type ContactNote = z.infer<typeof contactNoteSchema>;

export interface ResendConfig {
  apiKey: string;
  /** Without a verified domain, Resend only delivers to the account's own address. */
  to: string;
  from: string;
}

export interface ContactConfig {
  allowedOrigins: string[];
  /** null unless both the API key and the recipient are set. */
  resend: ResendConfig | null;
}

export interface NoteMailer {
  send(note: ContactNote): Promise<void>;
}

/** One visitor's note count in the current rate-limit window. */
export interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  hit(key: string): { allowed: boolean; retryAfter: number };
}

export interface ContactDeps {
  allowedOrigins: readonly string[];
  /** Per visitor */
  limiter: RateLimiter;
  /** All visitors together, so a script with many addresses can't burn the email quota */
  siteLimiter: RateLimiter;
  /** null when email sending is not configured. */
  mailer: NoteMailer | null;
  /** Error codes only; never the note's contents. */
  log?: (code: string) => void;
}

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

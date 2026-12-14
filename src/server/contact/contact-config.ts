import type { ResendConfig } from './mailer';

export interface ContactConfig {
  allowedOrigins: string[];
  resend: ResendConfig | null;
}

const DEFAULT_ORIGINS = ['http://localhost:4200', 'http://localhost:4000'];
/** Resend's shared test sender; works without owning a domain. */
const DEFAULT_FROM = "Meet's portfolio <onboarding@resend.dev>";

/** Contact settings from environment variables. Resend is null unless fully configured. */
export function parseContactConfig(env: Record<string, string | undefined>): ContactConfig {
  const apiKey = env['RESEND_API_KEY']?.trim() ?? '';
  const to = env['CONTACT_TO']?.trim() ?? '';
  const origins = (env['ALLOWED_ORIGINS'] ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  return {
    allowedOrigins: origins.length ? origins : DEFAULT_ORIGINS,
    resend: apiKey && to ? { apiKey, to, from: env['CONTACT_FROM']?.trim() || DEFAULT_FROM } : null,
  };
}

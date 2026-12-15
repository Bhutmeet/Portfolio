import type { ContactConfig } from './contact.model';

const DEFAULT_ORIGINS = ['http://localhost:4200', 'http://localhost:4000'];
/** Resend's shared test sender; works without owning a domain. */
const DEFAULT_FROM = "Meet's portfolio <onboarding@resend.dev>";

/** Contact settings from environment variables. Resend is null unless fully configured. */
export function parseContactConfig(env: Record<string, string | undefined>): ContactConfig {
  const apiKey = env['RESEND_API_KEY']?.trim() ?? '';
  const to = env['CONTACT_TO']?.trim() ?? '';
  const from = env['CONTACT_FROM']?.trim() || DEFAULT_FROM;

  const origins = (env['ALLOWED_ORIGINS'] ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  // Vercel's own URLs for this deployment, so the form works on *.vercel.app with no setup
  const vercelOrigins = ['VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_BRANCH_URL', 'VERCEL_URL']
    .map((name) => env[name]?.trim())
    .filter(Boolean)
    .map((host) => `https://${host}`);

  return {
    allowedOrigins: [...(origins.length ? origins : DEFAULT_ORIGINS), ...vercelOrigins],
    resend: apiKey && to ? { apiKey, to, from } : null,
  };
}

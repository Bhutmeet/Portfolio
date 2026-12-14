export interface ContactConfig {
  allowedOrigins: string[];
  gmail: { user: string; appPassword: string; to: string } | null;
}

const DEFAULT_ORIGINS = ['http://localhost:4200', 'http://localhost:4000'];

/** user@gmail.com → user+portfolio@gmail.com, so a Gmail filter can label the notes. */
export const portfolioAddress = (email: string) => {
  const at = email.lastIndexOf('@');
  return at > 0 ? `${email.slice(0, at)}+portfolio${email.slice(at)}` : email;
};

/** Contact settings from environment variables. Gmail is null unless fully configured. */
export function parseContactConfig(env: Record<string, string | undefined>): ContactConfig {
  const user = env['GMAIL_USER']?.trim() ?? '';
  // Google shows App Passwords in groups of four; spaces are not part of the password
  const appPassword = env['GMAIL_APP_PASSWORD']?.replace(/\s+/g, '') ?? '';
  const origins = (env['ALLOWED_ORIGINS'] ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  return {
    allowedOrigins: origins.length ? origins : DEFAULT_ORIGINS,
    gmail:
      user && appPassword
        ? { user, appPassword, to: env['CONTACT_TO']?.trim() || portfolioAddress(user) }
        : null,
  };
}

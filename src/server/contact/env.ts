import { existsSync } from 'node:fs';

import type { ContactConfig } from './contact.model';
import { parseContactConfig } from './contact-config';

/**
 * Contact settings for this server. Locally a .env file is read if present (it is
 * gitignored); hosted environments set the variables directly.
 */
export function readContactConfig(): ContactConfig {
  if (existsSync('.env')) process.loadEnvFile('.env');
  return parseContactConfig(process.env);
}

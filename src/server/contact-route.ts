import { existsSync } from 'node:fs';

import express, { type ErrorRequestHandler, type Router } from 'express';

import { parseContactConfig } from './contact-config';
import { handleContact } from './contact-handler';
import { createResendMailer } from './mailer';
import { createRateLimiter } from './rate-limit';

/** POST /api/contact for the Express server. */
export function contactRouter(): Router {
  // Locally a gitignored .env file; hosts set the variables directly
  if (existsSync('.env')) process.loadEnvFile('.env');
  const config = parseContactConfig(process.env);

  const deps = {
    allowedOrigins: config.allowedOrigins,
    limiter: createRateLimiter(),
    siteLimiter: createRateLimiter({ limit: 50, windowMs: 24 * 60 * 60_000 }),
    mailer: config.resend ? createResendMailer(config.resend) : null,
    log: (code: string) => console.error(`[contact] ${code}`),
  };

  const router = express.Router();

  router.post('/api/contact', express.json({ limit: '16kb' }), async (req, res) => {
    if (!req.is('application/json')) {
      res.status(415).json({ ok: false, error: 'invalid' });
      return;
    }
    const result = await handleContact(
      { body: req.body, ip: req.ip ?? 'unknown', origin: req.get('origin') },
      deps,
    );
    if (result.headers) res.set(result.headers);
    res.status(result.status).json(result.body);
  });

  // Malformed, oversized or wrongly encoded bodies: answer in the same shape instead of
  // Express's HTML error page
  const onBodyError: ErrorRequestHandler = (err, _req, res, next) => {
    const status = (err as { status?: number }).status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      res.status(status).json({ ok: false, error: 'invalid' });
      return;
    }
    next(err);
  };
  router.use('/api/contact', onBodyError);

  return router;
}

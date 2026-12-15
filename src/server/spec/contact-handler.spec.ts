import type { ContactDeps, ContactNote } from '../contact.model';
import { handleContact } from '../contact-handler';
import { createRateLimiter } from '../rate-limit';

const ORIGIN = 'http://localhost:4200';
const note = { name: 'Asha', email: 'asha@company.com', topic: 'a full-stack role', message: 'Hi' };

function setup(mailer: ContactDeps['mailer'] | 'default' = 'default') {
  const sent: ContactNote[] = [];
  const logs: string[] = [];
  const deps: ContactDeps = {
    allowedOrigins: [ORIGIN],
    limiter: createRateLimiter({ limit: 2, now: () => 0 }),
    siteLimiter: createRateLimiter({ limit: 3, now: () => 0 }),
    mailer:
      mailer === 'default'
        ? {
            send: async (n) => {
              sent.push(n);
            },
          }
        : mailer,
    log: (code) => logs.push(code),
  };
  // null = no Origin header (undefined would fall back to the default)
  const post = (body: unknown, origin: string | null = ORIGIN, ip = '1.2.3.4') =>
    handleContact({ body, ip, origin: origin ?? undefined }, deps);
  return { post, sent, logs };
}

describe('contact handler', () => {
  it('sends a valid note', async () => {
    const { post, sent } = setup();
    expect(await post(note)).toEqual({ status: 200, body: { ok: true } });
    expect(sent).toHaveLength(1);
    expect(sent[0].email).toBe('asha@company.com');
  });

  it('refuses other sites and requests without an origin, and logs it', async () => {
    const { post, sent, logs } = setup();
    expect((await post(note, 'https://evil.example')).status).toBe(403);
    expect((await post(note, null)).status).toBe(403);
    expect(sent).toHaveLength(0);
    expect(logs).toEqual(['forbidden-origin', 'forbidden-origin']);
  });

  it('counts IPv6 addresses in the same /64 as one visitor', async () => {
    const { post } = setup();
    await post(note, ORIGIN, '2001:db8:1:2::a');
    await post(note, ORIGIN, '2001:db8:1:2::b');
    expect((await post(note, ORIGIN, '2001:db8:1:2:ffff::c')).status).toBe(429);
  });

  it('caps notes across all visitors', async () => {
    const { post, sent, logs } = setup();
    for (const ip of ['1.1.1.1', '2.2.2.2', '3.3.3.3'])
      expect((await post(note, ORIGIN, ip)).status).toBe(200);
    const capped = await post(note, ORIGIN, '4.4.4.4');
    expect(capped.status).toBe(429);
    expect(capped.headers?.['Retry-After']).toBeDefined();
    expect(sent).toHaveLength(3);
    expect(logs).toEqual(['site-limit']);
  });

  it('limits repeated notes and says when to retry', async () => {
    const { post } = setup();
    await post(note);
    await post(note);
    const third = await post(note);
    expect(third.status).toBe(429);
    expect(third.headers?.['Retry-After']).toBe('900');
  });

  it('answers a filled honeypot normally without sending', async () => {
    const { post, sent } = setup();
    expect(await post({ ...note, company: 'Acme' })).toEqual({ status: 200, body: { ok: true } });
    expect(sent).toHaveLength(0);
  });

  it('names the fields that are wrong', async () => {
    const { post } = setup();
    expect(await post({ ...note, email: 'nope', name: '' })).toEqual({
      status: 400,
      body: { ok: false, error: 'invalid', fields: ['name', 'email'] },
    });
    expect((await post('not an object')).status).toBe(400);
  });

  it('reports a missing email setup as unavailable', async () => {
    const { post, logs } = setup(null);
    expect((await post(note)).status).toBe(503);
    expect(logs).toEqual(['not-configured']);
  });

  it('hides send errors from the visitor and logs only the code', async () => {
    const failing = {
      send: async () => {
        throw Object.assign(new Error('API key is invalid: re_secret'), { code: 'resend-401' });
      },
    };
    const { post, logs } = setup(failing);
    expect(await post(note)).toEqual({ status: 502, body: { ok: false, error: 'failed' } });
    expect(logs).toEqual(['resend-401']);
  });
});

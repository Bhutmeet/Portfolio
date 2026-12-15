import type { ContactNote } from '../contact.model';
import { parseContactConfig } from '../contact-config';
import { createResendMailer, noteSubject, noteText } from '../mailer';

const note: ContactNote = {
  name: 'Asha',
  email: 'asha@company.com',
  topic: 'a frontend role',
  message: 'We are hiring.',
};

const config = { apiKey: 're_test_key', to: 'me@gmail.com', from: 'Site <onboarding@resend.dev>' };

describe('note email', () => {
  it('starts the subject with [Portfolio]', () => {
    expect(noteSubject(note)).toBe('[Portfolio] Note from Asha: a frontend role');
    expect(noteSubject({ ...note, name: 'Asha\r\nBcc: x@y.z' })).not.toMatch(/[\r\n]/);
  });

  it('lists who wrote, about what, and the message', () => {
    const text = noteText(note);
    expect(text).toContain('Email: asha@company.com');
    expect(text).toContain('About: a frontend role');
    expect(text).toContain('We are hiring.');
    expect(noteText({ ...note, message: '' })).toContain('(no message)');
  });
});

describe('Resend mailer', () => {
  it('posts a plain-text email with the visitor as Reply-To', async () => {
    const calls: [string, RequestInit][] = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push([url, init]);
      return new Response(JSON.stringify({ id: 'abc' }), { status: 200 });
    }) as unknown as typeof fetch;

    await createResendMailer(config, fakeFetch).send(note);

    const [url, init] = calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>)['Authorization']).toBe('Bearer re_test_key');
    const body = JSON.parse(init.body as string);
    expect(body).toEqual({
      from: 'Site <onboarding@resend.dev>',
      to: ['me@gmail.com'],
      reply_to: 'asha@company.com',
      subject: '[Portfolio] Note from Asha: a frontend role',
      text: noteText(note),
    });
    expect(init.body).not.toContain('re_test_key');
  });

  it('fails with a short code only, never Resend’s message', async () => {
    const rejecting = (async () =>
      new Response(JSON.stringify({ message: 'API key is invalid' }), {
        status: 401,
      })) as unknown as typeof fetch;
    await expect(createResendMailer(config, rejecting).send(note)).rejects.toMatchObject({
      code: 'resend-401',
      message: 'resend-401',
    });

    const offline = (async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;
    await expect(createResendMailer(config, offline).send(note)).rejects.toMatchObject({
      code: 'network',
    });
  });
});

describe('contact config', () => {
  it('uses the Resend test sender by default', () => {
    expect(
      parseContactConfig({ RESEND_API_KEY: ' re_key ', CONTACT_TO: 'me@gmail.com' }).resend,
    ).toEqual({
      apiKey: 're_key',
      to: 'me@gmail.com',
      from: "Meet's portfolio <onboarding@resend.dev>",
    });
  });

  it('turns email off until the key and recipient are both set', () => {
    expect(parseContactConfig({ RESEND_API_KEY: 're_key' }).resend).toBeNull();
    expect(parseContactConfig({ CONTACT_TO: 'me@gmail.com' }).resend).toBeNull();
    expect(parseContactConfig({}).allowedOrigins).toEqual([
      'http://localhost:4200',
      'http://localhost:4000',
    ]);
  });

  it('reads allowed origins and a custom sender', () => {
    const parsed = parseContactConfig({
      RESEND_API_KEY: 're_key',
      CONTACT_TO: 'me@gmail.com',
      CONTACT_FROM: 'Meet <hello@meet.dev>',
      ALLOWED_ORIGINS: 'https://a.example, https://b.example',
    });
    expect(parsed.resend?.from).toBe('Meet <hello@meet.dev>');
    expect(parsed.allowedOrigins).toEqual(['https://a.example', 'https://b.example']);
  });

  it("adds Vercel's deployment URLs to the allowed origins", () => {
    const parsed = parseContactConfig({
      VERCEL_PROJECT_PRODUCTION_URL: 'portfolio.vercel.app',
      VERCEL_URL: 'portfolio-abc123.vercel.app',
    });
    expect(parsed.allowedOrigins).toEqual([
      'http://localhost:4200',
      'http://localhost:4000',
      'https://portfolio.vercel.app',
      'https://portfolio-abc123.vercel.app',
    ]);
  });
});

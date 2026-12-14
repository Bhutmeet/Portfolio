import { parseContactConfig, portfolioAddress } from './contact-config';
import type { ContactNote } from './contact-schema';
import { noteSubject, noteText } from './mailer';

const note: ContactNote = {
  name: 'Asha',
  email: 'asha@company.com',
  topic: 'a frontend role',
  message: 'We are hiring.',
};

describe('note email', () => {
  it('starts the subject with [Portfolio]', () => {
    expect(noteSubject(note)).toBe('[Portfolio] Note from Asha: a frontend role');
  });

  it('lists who wrote, about what, and the message', () => {
    const text = noteText(note);
    expect(text).toContain('Email: asha@company.com');
    expect(text).toContain('About: a frontend role');
    expect(text).toContain('We are hiring.');
    expect(noteText({ ...note, message: '' })).toContain('(no message)');
  });
});

describe('contact config', () => {
  it('sends to the +portfolio address by default', () => {
    expect(portfolioAddress('msbhut2722@gmail.com')).toBe('msbhut2722+portfolio@gmail.com');
    const config = parseContactConfig({
      GMAIL_USER: 'me@gmail.com',
      GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
    });
    expect(config.gmail).toEqual({
      user: 'me@gmail.com',
      appPassword: 'abcdefghijklmnop',
      to: 'me+portfolio@gmail.com',
    });
  });

  it('turns email off until both Gmail values are set', () => {
    expect(parseContactConfig({ GMAIL_USER: 'me@gmail.com' }).gmail).toBeNull();
    expect(parseContactConfig({}).allowedOrigins).toEqual([
      'http://localhost:4200',
      'http://localhost:4000',
    ]);
  });

  it('reads allowed origins and an explicit recipient', () => {
    const config = parseContactConfig({
      GMAIL_USER: 'me@gmail.com',
      GMAIL_APP_PASSWORD: 'x',
      CONTACT_TO: 'inbox@example.com',
      ALLOWED_ORIGINS: 'https://a.example, https://b.example',
    });
    expect(config.gmail?.to).toBe('inbox@example.com');
    expect(config.allowedOrigins).toEqual(['https://a.example', 'https://b.example']);
  });
});

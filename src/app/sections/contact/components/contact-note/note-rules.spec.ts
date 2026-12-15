import { buildMailto, isEmailValid, isNameValid, Note, noteError } from './note-rules';

describe('contact note rules', () => {
  it('needs a name that is not just spaces', () => {
    expect(isNameValid('')).toBe(false);
    expect(isNameValid('   ')).toBe(false);
    expect(isNameValid(' Asha ')).toBe(true);
  });

  it('needs an email with an @ and a domain', () => {
    expect(isEmailValid('asha')).toBe(false);
    expect(isEmailValid('asha@company')).toBe(false);
    expect(isEmailValid('asha @company.com')).toBe(false);
    expect(isEmailValid(' asha@company.com ')).toBe(true);
  });

  it('picks the message for what is missing', () => {
    expect(noteError(true, true)).toContain('Add your name and a full email address');
    expect(noteError(true, false)).toBe('Add your name so I know who is writing.');
    expect(noteError(false, true)).toContain('That email looks incomplete');
    expect(noteError(false, false)).toBe('');
  });

  it('fills the email with the note', () => {
    const note: Note = {
      name: ' Asha ',
      email: 'asha@company.com',
      topic: 'a frontend role',
      message: 'We are hiring.',
      company: '',
    };
    const url = new URL(buildMailto('me@example.com', note));
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('me@example.com');
    expect(url.searchParams.get('subject')).toBe('Hello from Asha');
    expect(url.searchParams.get('body')).toBe(
      "Hi Meet,\n\nMy name is Asha (asha@company.com), and I'm reaching out about a frontend role.\n\nWe are hiring.\n",
    );
  });
});

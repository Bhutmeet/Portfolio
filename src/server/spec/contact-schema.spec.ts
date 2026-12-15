import { contactNoteSchema, isHoneypotFilled } from '../contact-schema';

const valid = {
  name: ' Asha ',
  email: ' asha@company.com ',
  topic: 'a frontend role',
  message: 'We are hiring.',
  company: '',
};

describe('contact schema', () => {
  it('accepts a valid note and trims it', () => {
    const r = contactNoteSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({ name: 'Asha', email: 'asha@company.com' });
  });

  it('allows an empty or missing message', () => {
    const rest: Partial<typeof valid> = { ...valid };
    delete rest.message;
    expect(contactNoteSchema.safeParse(rest).data?.message).toBe('');
  });

  it.each([
    ['an empty name', { name: '   ' }],
    ['a name with a line break', { name: 'Asha\r\nBcc: x@y.z' }],
    ['a name over 100 characters', { name: 'a'.repeat(101) }],
    ['an email without a domain', { email: 'asha@company' }],
    ['an email with a line break', { email: 'asha@company.com\nx' }],
    ['an unknown topic', { topic: 'crypto' }],
    ['a message over 2000 characters', { message: 'a'.repeat(2001) }],
  ])('rejects %s', (_label, change) => {
    expect(contactNoteSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });

  it('keeps line breaks in the message', () => {
    expect(contactNoteSchema.safeParse({ ...valid, message: 'Line 1\nLine 2' }).success).toBe(true);
  });

  it('spots a filled honeypot', () => {
    expect(isHoneypotFilled({ company: 'Acme' })).toBe(true);
    expect(isHoneypotFilled({ company: '  ' })).toBe(false);
    expect(isHoneypotFilled({})).toBe(false);
    expect(isHoneypotFilled(null)).toBe(false);
  });
});

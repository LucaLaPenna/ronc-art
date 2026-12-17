import { describe, expect, it } from 'vitest';
import { validateEnquiry } from '../../src/lib/enquiryValidation';

const valid = {
  name: 'Example Customer',
  email: 'customer@example.com',
  phone: '+44 7700 900123',
  message: 'Please contact me about a renovation.',
  consent: true,
};

describe('enquiry validation', () => {
  it('accepts and trims a valid enquiry', () => {
    const result = validateEnquiry(JSON.stringify(valid));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.name).toBe(valid.name);
  });

  it.each([
    '{}',
    'not json',
    'null',
    '[]',
    JSON.stringify({ ...valid, consent: false }),
    JSON.stringify({ ...valid, email: 'invalid' }),
    JSON.stringify({ ...valid, phone: undefined }),
    JSON.stringify({ ...valid, phone: 'invalid' }),
    JSON.stringify({ ...valid, phone: '123' }),
    JSON.stringify({ ...valid, phone: '+1 202 555 0100' }),
    JSON.stringify({ ...valid, email: 'customer@example' }),
    JSON.stringify({ ...valid, message: null }),
    JSON.stringify({ ...valid, unexpected: 'extra' }),
  ])('rejects invalid payload %s', (payload) => {
    expect(validateEnquiry(payload).ok).toBe(false);
  });

  it.each(['', 'Short', undefined])(
    'accepts optional message %s',
    (message) => {
      const result = validateEnquiry(JSON.stringify({ ...valid, message }));
      expect(result).toEqual({
        ok: true,
        value: { ...valid, message: message ?? '' },
      });
    },
  );

  it('accepts an empty honeypot and flags a filled one as spam', () => {
    expect(validateEnquiry(JSON.stringify({ ...valid, website: '' })).ok).toBe(
      true,
    );
    expect(
      validateEnquiry(JSON.stringify({ ...valid, website: 'spam.example' })),
    ).toEqual({ ok: false, reason: 'spam' });
  });

  it('rejects oversized payloads before parsing', () => {
    expect(validateEnquiry('x'.repeat(4097))).toEqual({
      ok: false,
      reason: 'too_large',
    });
  });
});

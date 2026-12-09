import { describe, expect, it } from 'vitest';
import { validateEnquiry } from '../../src/lib/enquiryValidation';

const valid = {
  name: 'Example Customer',
  email: 'customer@example.com',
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
    JSON.stringify({ ...valid, message: 'short' }),
    JSON.stringify({ ...valid, unexpected: 'extra' }),
  ])('rejects invalid payload %s', (payload) => {
    expect(validateEnquiry(payload).ok).toBe(false);
  });

  it('rejects oversized payloads before parsing', () => {
    expect(validateEnquiry('x'.repeat(4097))).toEqual({
      ok: false,
      reason: 'too_large',
    });
  });
});

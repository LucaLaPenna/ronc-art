import { describe, expect, it } from 'vitest';
import {
  checkContactFields,
  isValidEmail,
  isValidUkPhone,
} from '../../src/lib/contactFieldRules';

describe('UK phone numbers', () => {
  it.each([
    '07700 900123',
    '07700900123',
    '+44 7700 900123',
    '+447700900123',
    '+44 (0)7700 900123',
    '0044 7700 900123',
    '01223 123456',
    '(01223) 123456',
    '020 7946 0000',
    '0121-496-0000',
    '016977 3456',
    '0800 123 4567',
  ])('accepts %s', (phone) => expect(isValidUkPhone(phone)).toBe(true));

  it.each([
    '',
    '123',
    '0770 090 012',
    '077009001234',
    '7700 900123',
    '00 7700 900123',
    '+1 202 555 0100',
    '+33 6 12 34 56 78',
    '07700 9OO123',
    '07700 900123 ext 4',
    '++44 7700 900123',
    '0' + '1'.repeat(40),
  ])('rejects %s', (phone) => expect(isValidUkPhone(phone)).toBe(false));
});

describe('email addresses', () => {
  it.each([
    'customer@example.com',
    'first.last+tiles@example.co.uk',
    'Info@Ronc-Art.co.uk',
  ])('accepts %s', (email) => expect(isValidEmail(email)).toBe(true));

  it.each([
    'invalid',
    'name@',
    '@example.com',
    'name@example',
    'name@example.c',
    'name@@example.com',
    'name example@example.com',
    'name@exa mple.com',
    'name@-example.com',
    'name@example..com',
    '.name@example.com',
    'na..me@example.com',
    'name@example.com.',
    `${'a'.repeat(65)}@example.com`,
  ])('rejects %s', (email) => expect(isValidEmail(email)).toBe(false));
});

describe('field messages', () => {
  it('returns no errors for valid details', () => {
    expect(
      checkContactFields({
        name: 'Example Customer',
        email: 'customer@example.com',
        phone: '07700 900123',
        message: '',
      }),
    ).toEqual({});
  });

  it('explains each problem field', () => {
    const errors = checkContactFields({
      name: '',
      email: 'name@example',
      phone: '123',
      message: 'x'.repeat(2001),
    });
    expect(Object.keys(errors).sort()).toEqual([
      'email',
      'message',
      'name',
      'phone',
    ]);
    expect(errors.phone).toContain('UK phone number');
  });
});

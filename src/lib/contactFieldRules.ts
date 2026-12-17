// Field rules shared by the browser form and the contact Lambda, so a request
// that skips the page is held to exactly the same standard.

export type ContactField = 'name' | 'email' | 'phone' | 'message';
export type FieldErrors = Partial<Record<ContactField, string>>;

export const MAX_MESSAGE_LENGTH = 2000;

// Practical rather than full RFC 5322: one @, no spaces, a dotted domain made
// of letters, digits and hyphens, and a top-level domain of 2+ letters.
const emailPattern =
  /^[^\s@"(),:;<>[\]\\]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function isValidEmail(email: string): boolean {
  const local = email.split('@')[0] ?? '';
  return (
    email.length <= 254 &&
    local.length <= 64 &&
    emailPattern.test(email) &&
    !local.startsWith('.') &&
    !local.endsWith('.') &&
    !local.includes('..')
  );
}

// Accepts UK numbers written as 07700 900123, 01223 123456, 020 7946 0000,
// +44 7700 900123, +44 (0)7700 900123 or 0044 7700 900123, with optional
// spaces, hyphens, dots or brackets. UK numbers are 0 plus 9 or 10 digits;
// mobiles (07) are always 0 plus 10 digits.
export function isValidUkPhone(phone: string): boolean {
  if (phone.length > 32 || !/^\+?[0-9() .-]+$/.test(phone)) return false;
  const national = phone
    .replace(/[\s().-]/g, '')
    .replace(/^(?:\+44|0044)0?/, '0');
  if (!/^0[1-9][0-9]{8,9}$/.test(national)) return false;
  return !national.startsWith('07') || national.length === 11;
}

function hasControlCharacters(value: string): boolean {
  return [...value].some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 && code !== 9 && code !== 10 && code !== 13;
  });
}

// Returns a message for each field that fails, worded for the visitor.
// Expects values that are already trimmed.
export function checkContactFields(values: Record<ContactField, string>) {
  const errors: FieldErrors = {};
  const { name, email, phone, message } = values;

  if (name.length < 2) errors.name = 'Enter your name.';
  else if (name.length > 120) errors.name = 'Enter a shorter name.';
  else if (hasControlCharacters(name) || /[\r\n]/.test(name)) {
    errors.name = 'Enter your name without special characters.';
  }

  if (!email) errors.email = 'Enter your email address.';
  else if (!isValidEmail(email) || hasControlCharacters(email)) {
    errors.email = 'Enter a valid email address, like name@example.com.';
  }

  if (!phone) errors.phone = 'Enter your phone number.';
  else if (!isValidUkPhone(phone)) {
    errors.phone =
      'Enter a valid UK phone number, like 07700 900123 or 01223 123456.';
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Keep your message under ${MAX_MESSAGE_LENGTH} characters.`;
  } else if (hasControlCharacters(message)) {
    errors.message = 'Remove any special characters from your message.';
  }

  return errors;
}

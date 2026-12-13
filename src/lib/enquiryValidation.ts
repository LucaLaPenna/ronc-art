export const MAX_ENQUIRY_BYTES = 4096;
export const MAX_MESSAGE_LENGTH = 2000;

export interface Enquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
  consent: true;
}

// 'spam' means the hidden honeypot field was filled: the caller should
// pretend success without sending, so automated senders get no signal.
export type EnquiryResult =
  | { ok: true; value: Enquiry }
  | { ok: false; reason: 'invalid' | 'too_large' | 'spam' };

const encoder = new TextEncoder();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function containsControlCharacters(value: string): boolean {
  return [...value].some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 && code !== 9 && code !== 10 && code !== 13;
  });
}

export function validateEnquiry(raw: string): EnquiryResult {
  if (encoder.encode(raw).byteLength > MAX_ENQUIRY_BYTES) {
    return { ok: false, reason: 'too_large' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'invalid' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, reason: 'invalid' };
  }

  const fields = parsed as Record<string, unknown>;
  if (
    Object.keys(fields).some(
      (key) =>
        !['name', 'email', 'phone', 'message', 'consent', 'website'].includes(
          key,
        ),
    ) ||
    typeof fields.name !== 'string' ||
    typeof fields.email !== 'string' ||
    typeof fields.phone !== 'string' ||
    (fields.message !== undefined && typeof fields.message !== 'string') ||
    (fields.website !== undefined && typeof fields.website !== 'string') ||
    fields.consent !== true
  ) {
    return { ok: false, reason: 'invalid' };
  }

  const name = fields.name.trim();
  const email = fields.email.trim();
  const phone = fields.phone.trim();
  const phoneDigits = phone.replace(/\D/g, '');
  const message = (fields.message ?? '').trim();

  if (
    name.length < 2 ||
    name.length > 120 ||
    email.length > 254 ||
    !emailPattern.test(email) ||
    phone.length > 32 ||
    !/^\+?[0-9(). -]+$/.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    message.length > MAX_MESSAGE_LENGTH ||
    containsControlCharacters(name + email + message) ||
    name.includes('\n') ||
    name.includes('\r')
  ) {
    return { ok: false, reason: 'invalid' };
  }

  if (typeof fields.website === 'string' && fields.website.trim() !== '') {
    return { ok: false, reason: 'spam' };
  }

  return { ok: true, value: { name, email, phone, message, consent: true } };
}

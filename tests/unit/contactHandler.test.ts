import { describe, expect, it, vi } from 'vitest';
import { createContactHandler } from '../../backend/contactHandler';

const origin = 'https://example.com';
const request = {
  requestContext: { http: { method: 'POST' } },
  headers: { origin, 'content-type': 'application/json' },
  body: JSON.stringify({
    name: 'Example Customer',
    email: 'customer@example.com',
    message: 'Please contact me about a renovation.',
    consent: true,
  }),
};

describe('contact handler', () => {
  it('does not send when disabled', async () => {
    const send = vi.fn();
    const handler = createContactHandler({ enabled: false, origin, send });
    expect((await handler(request)).statusCode).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it('rejects foreign origins and invalid input', async () => {
    const send = vi.fn();
    const handler = createContactHandler({ enabled: true, origin, send });
    expect((await handler({ ...request, headers: {} })).statusCode).toBe(400);
    expect((await handler({ ...request, body: '{}' })).statusCode).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it('accepts a valid enquiry and returns no personal data', async () => {
    const send = vi.fn();
    const handler = createContactHandler({ enabled: true, origin, send });
    const result = await handler(request);
    expect(result.statusCode).toBe(202);
    expect(send).toHaveBeenCalledOnce();
    expect(result.body).not.toContain('customer@example.com');
  });

  it('returns a generic error on delivery failure', async () => {
    const send = vi.fn().mockRejectedValue(new Error('private detail'));
    const handler = createContactHandler({ enabled: true, origin, send });
    const result = await handler(request);
    expect(result.statusCode).toBe(503);
    expect(result.body).not.toContain('private detail');
  });
});

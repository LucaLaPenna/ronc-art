import { validateEnquiry, type Enquiry } from '../src/lib/enquiryValidation.js';

interface Request {
  requestContext?: { http?: { method?: string } };
  headers?: Record<string, string | undefined>;
  body?: string;
  isBase64Encoded?: boolean;
}

interface Configuration {
  enabled: boolean;
  origin: string;
  send: (enquiry: Enquiry) => Promise<void>;
}

function response(statusCode: number, message: string) {
  return {
    statusCode,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
    },
    body: JSON.stringify({ message }),
  };
}

export function createContactHandler(config: Configuration) {
  return async (request: Request) => {
    if (!config.enabled) return response(503, 'Enquiries are unavailable.');
    if (request.requestContext?.http?.method !== 'POST') {
      return response(405, 'Method not allowed.');
    }

    if (
      !config.origin ||
      request.headers?.origin !== config.origin ||
      request.headers?.['content-type']?.split(';')[0].trim() !==
        'application/json' ||
      request.isBase64Encoded ||
      typeof request.body !== 'string'
    ) {
      return response(400, 'Invalid enquiry.');
    }

    const result = validateEnquiry(request.body);
    if (!result.ok && result.reason === 'spam') {
      return response(202, 'Enquiry received.');
    }
    if (!result.ok) {
      return response(
        result.reason === 'too_large' ? 413 : 400,
        'Invalid enquiry.',
      );
    }

    try {
      await config.send(result.value);
      return response(202, 'Enquiry received.');
    } catch {
      return response(503, 'Unable to send your enquiry. Please try later.');
    }
  };
}

import { describe, expect, it } from 'vitest';
import { mediaBaseUrl, mediaUrl } from '../../src/data/media';

describe('project media addresses', () => {
  it('uses the configured CloudFront address without a trailing slash', () => {
    expect(mediaBaseUrl('https://d123.cloudfront.net/')).toBe(
      'https://d123.cloudfront.net',
    );
    expect(
      mediaUrl(
        '/outdoor/001-patio/after/patio-finished.webp',
        'https://d123.cloudfront.net',
      ),
    ).toBe(
      'https://d123.cloudfront.net/outdoor/001-patio/after/patio-finished.webp',
    );
  });

  it('falls back to a local path when no media address is configured', () => {
    expect(mediaBaseUrl(undefined)).toBe('');
    expect(mediaUrl('outdoor/001-patio/before/garden.webp', '')).toBe(
      '/outdoor/001-patio/before/garden.webp',
    );
  });

  it('rejects empty keys and parent directory segments', () => {
    expect(() => mediaUrl('', '')).toThrow();
    expect(() => mediaUrl('outdoor/../secret.webp', '')).toThrow();
  });
});

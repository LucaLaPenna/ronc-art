import { describe, expect, it } from 'vitest';
import { business, about } from '../../src/data/business';
import { services } from '../../src/data/services';

describe('Ronc Art business content', () => {
  it('uses the confirmed production domain and location', () => {
    expect(business.domain).toBe('ronc-art.co.uk');
    expect(business.location).toBe('Cambridge');
    expect(about.join(' ')).toContain('2019');
  });

  it('includes general building and Venetian plaster without advertising excluded trades', () => {
    const names = services.map((service) => service.name);
    expect(names).toContain('General building');
    expect(names).toContain('Venetian plaster');
    expect(names.join(' ')).not.toMatch(/plumbing|electrical/i);
    expect(new Set(names).size).toBe(names.length);
  });
});

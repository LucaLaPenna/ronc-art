import { describe, expect, it } from 'vitest';
import { business, about } from '../../src/data/business';
import { services } from '../../src/data/services';

describe('Ronc Art business content', () => {
  it('uses the confirmed production domain and location', () => {
    expect(business.domain).toBe('ronc-art.co.uk');
    expect(business.location).toBe('Cambridge');
    expect(business.owner).toBe('Giuseppe Antonio Ronca');
    expect(business.serviceRadiusMiles).toBe(15);
    expect(about.join(' ')).toContain('building business');
  });

  it('states the owner-confirmed free site visit and quote', () => {
    expect(business.quote.label).toBe('Free site visit and quote');
    expect(business.quote.summary).toMatch(/no charge/);
  });

  it('includes general building and flooring without advertising withdrawn or excluded trades', () => {
    const names = services.map((service) => service.name);
    expect(names).toContain('General building');
    expect(names).toContain('Flooring');
    expect(names.join(' ')).not.toMatch(/Venetian|plumbing|electrical/i);
    expect(new Set(names).size).toBe(names.length);
  });
});

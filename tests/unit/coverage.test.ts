import { describe, expect, it } from 'vitest';
import { checkCoverage } from '../../src/lib/coverage';

describe('indicative postcode coverage', () => {
  it('normalises full postcodes and district codes', () => {
    expect(checkCoverage(' cb2 1aa ')).toBe('nearby');
    expect(checkCoverage('CB24')).toBe('nearby');
  });
  it('distinguishes boundary districts and unknown districts', () => {
    expect(checkCoverage('CB8 0AA')).toBe('boundary');
    expect(checkCoverage('EH1 1AA')).toBe('unknown');
  });
  it('rejects malformed input without claiming a location', () => {
    expect(checkCoverage('Cambridge')).toBe('invalid');
    expect(checkCoverage('')).toBe('invalid');
  });
});

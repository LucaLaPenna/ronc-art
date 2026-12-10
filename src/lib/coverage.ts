import { nearbyDistricts, boundaryDistricts } from '../data/coverage';

export type CoverageResult = 'nearby' | 'boundary' | 'unknown' | 'invalid';

export function checkCoverage(value: string): CoverageResult {
  const compact = value.trim().toUpperCase().replace(/\s+/g, '');
  const match = compact.match(/^([A-Z]{1,2}\d[A-Z\d]?)(?:\d[A-Z]{2})?$/);
  if (!match) return 'invalid';
  const district = match[1];
  if (nearbyDistricts.some((item) => item === district)) return 'nearby';
  if (boundaryDistricts.some((item) => item === district)) return 'boundary';
  return 'unknown';
}

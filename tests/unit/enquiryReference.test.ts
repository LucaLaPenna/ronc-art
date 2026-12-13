import { describe, expect, it } from 'vitest';
import {
  createEnquiryReference,
  createEnquirySubject,
} from '../../backend/enquiryReference';

describe('enquiry reference', () => {
  it('uses UK local date and time with a random suffix', () => {
    // 13 Dec is GMT; 1 Jul is BST (UTC+1).
    const winter = new Date('2026-12-13T09:29:00Z');
    const summer = new Date('2026-07-01T23:05:00Z');
    expect(createEnquiryReference(winter, () => 0)).toBe('RA-261213-0929-AA');
    expect(createEnquiryReference(summer, () => 31)).toBe('RA-260702-0005-99');
  });

  it('differs for enquiries sent in the same minute', () => {
    const now = new Date('2026-12-13T09:29:00Z');
    const references = new Set(
      Array.from({ length: 20 }, () => createEnquiryReference(now)),
    );
    expect(references.size).toBeGreaterThan(1);
  });

  it('numbers the subject when the counter supplies a number', () => {
    expect(createEnquirySubject(12, 'Jane Smith')).toBe(
      'Enquiry #12 from Jane Smith',
    );
  });

  it('puts the fallback reference and name in the subject', () => {
    expect(createEnquirySubject('RA-261213-0929-K7', 'Jane Smith')).toBe(
      'Enquiry RA-261213-0929-K7 from Jane Smith',
    );
  });
});

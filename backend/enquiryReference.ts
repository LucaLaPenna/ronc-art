// Fallback when the counter table cannot be reached, so an enquiry is never
// lost over numbering: UK date and time to the minute, plus two random
// characters so enquiries sent in the same minute still differ.
const suffixAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomIndex(max: number): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] % max;
}

export function createEnquiryReference(
  now: Date = new Date(),
  pick: (max: number) => number = randomIndex,
): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  const suffix = [0, 1]
    .map(() => suffixAlphabet[pick(suffixAlphabet.length)])
    .join('');
  return `RA-${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}-${suffix}`;
}

// A number from the counter gives "Enquiry #12"; otherwise the fallback reference.
export function createEnquirySubject(
  reference: number | string,
  name: string,
): string {
  const label = typeof reference === 'number' ? `#${reference}` : reference;
  return `Enquiry ${label} from ${name}`;
}

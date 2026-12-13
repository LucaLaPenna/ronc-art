// Unique without a database: UK date and time to the minute, plus two random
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

export function createEnquirySubject(reference: string, name: string): string {
  return `Enquiry ${reference} from ${name}`;
}

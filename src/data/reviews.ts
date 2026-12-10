export interface Review {
  /** Exact, approved quotation from a genuine customer. */
  quote: string;
  customer: string;
  sourceUrl?: string;
}

// Do not publish invented reviews or identify customers without permission.
export const reviews: readonly Review[] = [];

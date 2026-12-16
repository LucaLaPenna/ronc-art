export const business = {
  name: 'Ronc Art',
  owner: 'Giuseppe Antonio Ronca',
  location: 'Cambridge',
  serviceRadiusMiles: 15,
  domain: 'ronc-art.co.uk',
  description: 'General Building & Property Services',
  logo: '/images/ronc-logo.webp',
  // Correspondence address required for a sole trader's website. Shown only on
  // the privacy notice and business information pages, not across the site.
  address: {
    street: '14 Lovell Road',
    town: 'Cambridge',
    postcode: 'CB4 2QR',
  },
  contact: {
    email: 'Info@ronc-art.co.uk',
    phone: '+44 7753 174676',
    alternativePhone: '+44 7935 809176',
  },
  quote: {
    label: 'Free site visit and quote',
    summary:
      'We visit, look at the job with you and give you a price, at no charge.',
  },
  social: {
    instagram: 'https://www.instagram.com/ronc_art2/',
    tiktok: 'https://www.tiktok.com/@giusepperonca7',
  },
} as const;

export const about = [
  'Ronc Art is an independent building business based in Cambridge, working on residential and commercial properties.',
  'We carry out general building, renovations and improvements to interiors and outdoor areas.',
];

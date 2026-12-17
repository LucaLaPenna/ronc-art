export interface Service {
  slug: string;
  name: string;
  description: string;
  // Short paragraphs for the service page. Describe only work Giuseppe
  // has confirmed he carries out.
  details: readonly string[];
  // Project whose cover photo illustrates the service card. Pick a different
  // project for each service so no photo repeats on the homepage.
  photoProject?: string;
}

export const services = [
  {
    slug: 'general-building',
    name: 'General building',
    description: 'Residential and commercial construction and building work.',
    details: [
      'We carry out general building, renovations and improvements for homes and business premises, inside and out.',
      'Every job starts with a free site visit, so we can agree what needs doing and give you a clear quote.',
    ],
    photoProject: 'full-bathroom-renovation',
  },
  {
    slug: 'plastering',
    name: 'Plastering & skimming',
    description: 'Wall and ceiling preparation and finishing.',
    details: [
      'We prepare and finish walls and ceilings, leaving a smooth surface that is ready for decorating.',
      'Plastering often follows other building work, so it can be part of a larger job or booked on its own.',
    ],
  },
  {
    slug: 'flooring',
    name: 'Flooring',
    description: 'Flooring for interiors and outdoor areas.',
    details: [
      'We lay floors indoors and out, from tiled floors in bathrooms to paved patios and paths.',
      'A good floor depends on the ground beneath it, so we prepare and level the base before laying the finish.',
    ],
    photoProject: 'patio-and-paths',
  },
  {
    slug: 'tiling',
    name: 'Tiling',
    description: 'Wall and floor tiling for kitchens and bathrooms.',
    details: [
      'We tile kitchen splashbacks, bathroom walls and floors, from stripping off the old tiles to the finished grout.',
      'Tiles show every uneven wall, so we prepare the surface first and set out the layout before fixing the first tile.',
    ],
    photoProject: 'kitchen-splashback-tiling',
  },
  {
    slug: 'painting-decorating',
    name: 'Painting & decorating',
    description: 'Interior and exterior painting and decorating.',
    details: [
      'We paint and decorate rooms and the outside of properties, preparing surfaces first for a clean, lasting finish.',
    ],
    photoProject: 'stairs-renovation',
  },
  {
    slug: 'exterior-works',
    name: 'Exterior works',
    description: 'Outdoor building and property improvements.',
    details: [
      'We improve gardens and the outside of properties, including patios, paths and edging.',
      'Outdoor work starts with clearing and preparing the ground, so the finished surface stays level and drains well.',
    ],
    photoProject: 'garden-patio-and-side-path',
  },
] as const satisfies readonly Service[];

export type ServiceSlug = (typeof services)[number]['slug'];

export function serviceBySlug(slug: ServiceSlug): Service {
  const service = services.find((candidate) => candidate.slug === slug);
  if (!service) throw new Error(`Unknown service: ${slug}`);
  return service;
}

import { mediaUrl } from './media.ts';
import type { Service, ServiceSlug } from './services.ts';

export interface ProjectPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  featured?: boolean;
}

export interface ProjectVideo {
  src: string;
  poster: string;
  description: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: string;
  // Each project appears on the page of every service listed here.
  services: readonly ServiceSlug[];
  photos: readonly ProjectPhoto[];
  // Set to false to keep a project's photos out of the homepage carousel
  // while it still uses its featured photo as the project card cover.
  homepageCarousel?: boolean;
  videos?: readonly ProjectVideo[];
  comparison?: {
    before: ProjectPhoto;
    after: ProjectPhoto;
  };
}

// Add only approved, genuine completed projects.
// List photos in project order (before, during, then after) so the gallery
// tells the story; videos follow the photos. Photos marked featured set the
// homepage carousel and the project card cover, strongest first.
export const projects: readonly Project[] = [
  {
    slug: 'patio-and-paths',
    title: 'Patio and side paths',
    summary: 'A paved rear patio and side paths with contrasting edging.',
    category: 'Outdoor',
    services: ['flooring', 'exterior-works'],
    photos: [
      {
        src: mediaUrl('/outdoor/001-patio/before/garden.webp'),
        alt: 'The rear garden before the patio work',
        width: 1280,
        height: 960,
      },
      {
        src: mediaUrl('/outdoor/001-patio/before/side-path.webp'),
        alt: 'The existing side path before the work',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl('/outdoor/001-patio/before/side-entrance.webp'),
        alt: 'The side entrance and garden before the work',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl('/outdoor/001-patio/after/patio-finished.webp'),
        alt: 'Finished rear patio with diagonal paving and a contrasting border',
        width: 1280,
        height: 1280,
        featured: true,
      },
      {
        src: mediaUrl('/outdoor/001-patio/after/side-path-finished.webp'),
        alt: 'Finished paving continuing along the narrow side passage',
        width: 1280,
        height: 1280,
        featured: true,
      },
    ],
    videos: [
      {
        src: mediaUrl('/outdoor/001-patio/after/patio-walkthrough.mp4'),
        poster: mediaUrl('/outdoor/001-patio/after/patio-finished.webp'),
        description:
          'Walk through the finished side passage and rear patio, showing the paving, edging and area beside the doors.',
      },
      {
        src: mediaUrl('/outdoor/001-patio/after/entrance-walkthrough.mp4'),
        poster: mediaUrl('/outdoor/001-patio/after/side-path-finished.webp'),
        description:
          'A closer look at the paving along the entrance path, including its border and the patterned tiles beside the door.',
      },
    ],
  },
  {
    slug: 'bathroom-tiling',
    title: 'Bathroom tiling, bath to shower',
    summary:
      'Wall and floor tiling in a bathroom where the bath made way for a shower, from strip-out to finish.',
    category: 'Indoor',
    services: ['flooring'],
    homepageCarousel: false,
    photos: [
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/before/bathroom-with-bath.webp',
        ),
        alt: 'The bathroom before the work, with the bath and grey metro wall tiles around the window',
        width: 1280,
        height: 1280,
      },
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/before/shower-room-stripped-out.webp',
        ),
        alt: 'The bathroom stripped back to the floorboards before the work',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/before/shower-tray-area.webp',
        ),
        alt: 'The shower area before tiling, with bare walls',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/during/shower-room-tiling.webp',
        ),
        alt: 'Green wall tiles going up in the shower area during the work',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/after/shower-room-finished.webp',
        ),
        alt: 'The finished bathroom with pale wall and floor tiles and a green tiled border',
        width: 1280,
        height: 1280,
        featured: true,
      },
    ],
    videos: [
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/before/bathroom-with-bath.mp4',
        ),
        poster: mediaUrl(
          '/indoor/001-bathroom-tiling/before/bathroom-with-bath.webp',
        ),
        description:
          'The bathroom before the work, with the bath and the original grey metro tiling around the window.',
      },
      {
        src: mediaUrl(
          '/indoor/001-bathroom-tiling/after/shower-room-walkthrough.mp4',
        ),
        poster: mediaUrl(
          '/indoor/001-bathroom-tiling/after/shower-room-finished.webp',
        ),
        description:
          'Walk through the finished bathroom, showing the floor tiles, the green tiled border and the tiling inside the shower.',
      },
    ],
  },
  {
    slug: 'garden-patio-and-side-path',
    title: 'Garden patio and side path',
    summary:
      'A new rear patio with a dark block border and a paved path along the side of the house.',
    category: 'Outdoor',
    services: ['flooring', 'exterior-works'],
    photos: [
      {
        src: mediaUrl('/outdoor/002-patio/before/house-wall-dug-out.webp'),
        alt: 'Ground dug out along the house wall at the start of the work',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl('/outdoor/002-patio/before/garden-cleared.webp'),
        alt: 'The garden cleared and dug out before the new paving',
        width: 1280,
        height: 960,
      },
      {
        src: mediaUrl('/outdoor/002-patio/before/old-patio-lifted.webp'),
        alt: 'The old patio lifted outside the folding doors',
        width: 1280,
        height: 960,
      },
      {
        src: mediaUrl('/outdoor/002-patio/before/side-garden-cleared.webp'),
        alt: 'The cleared ground along the side of the house before paving',
        width: 960,
        height: 1280,
      },
      {
        src: mediaUrl('/outdoor/002-patio/during/patio-base-levelled.webp'),
        alt: 'The patio area levelled and edged, ready for the slabs',
        width: 1280,
        height: 960,
      },
      {
        src: mediaUrl('/outdoor/002-patio/after/patio-finished.webp'),
        alt: 'Finished rear patio with large grey slabs and a dark block border',
        width: 1280,
        height: 960,
        featured: true,
      },
      {
        src: mediaUrl('/outdoor/002-patio/after/side-path-finished.webp'),
        alt: 'Finished paved path along the side of the house',
        width: 1280,
        height: 960,
      },
      {
        src: mediaUrl('/outdoor/002-patio/after/patio-from-doors.webp'),
        alt: 'The finished patio seen from the open folding doors',
        width: 1280,
        height: 960,
      },
    ],
    videos: [
      {
        src: mediaUrl('/outdoor/002-patio/during/patio-slabs-being-laid.mp4'),
        poster: mediaUrl('/outdoor/002-patio/during/patio-base-levelled.webp'),
        description:
          'The large grey slabs being bedded and spaced outside the doors during the work.',
      },
      {
        src: mediaUrl(
          '/outdoor/002-patio/after/patio-and-path-walkthrough.mp4',
        ),
        poster: mediaUrl('/outdoor/002-patio/after/patio-finished.webp'),
        description:
          'Walk along the finished side path to the rear patio, showing the slabs and the dark block border.',
      },
    ],
  },
];

export function coverPhoto(project: Project): ProjectPhoto | undefined {
  return project.photos.find((photo) => photo.featured) ?? project.photos[0];
}

export function projectsForService(slug: ServiceSlug): readonly Project[] {
  return projects.filter((project) => project.services.includes(slug));
}

export function servicePhoto(service: Service): ProjectPhoto | undefined {
  const project = projects.find(({ slug }) => slug === service.photoProject);
  return project && coverPhoto(project);
}

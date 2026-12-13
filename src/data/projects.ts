import { mediaUrl } from './media.ts';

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
  photos: readonly ProjectPhoto[];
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
];

export function coverPhoto(project: Project): ProjectPhoto | undefined {
  return project.photos.find((photo) => photo.featured) ?? project.photos[0];
}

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

// Media is served from CloudFront when PUBLIC_MEDIA_BASE_URL is configured.
// The fallback preserves local development paths until the CDN is provisioned.
const mediaBase = (import.meta.env?.PUBLIC_MEDIA_BASE_URL ?? '').replace(
  /\/$/,
  '',
);
const media = (path: string) => `${mediaBase}${path}`;

// Add only approved, genuine completed projects.
// The order of photos marked featured sets the homepage carousel order:
// put the strongest photo first.
export const projects: readonly Project[] = [
  {
    slug: 'patio-and-paths',
    title: 'Patio and side paths',
    summary: 'A paved rear patio and side paths with contrasting edging.',
    category: 'Outdoor',
    photos: [
      {
        src: media('/outdoor/001-patio/after/patio-finished.webp'),
        alt: 'Finished rear patio with diagonal paving and a contrasting border',
        width: 1280,
        height: 1280,
        featured: true,
      },
      {
        src: media('/outdoor/001-patio/after/side-path-finished.webp'),
        alt: 'Finished paving continuing along the narrow side passage',
        width: 1280,
        height: 1280,
        featured: true,
      },
      {
        src: media('/outdoor/001-patio/before/garden.webp'),
        alt: 'The rear garden before the patio work',
        width: 1280,
        height: 960,
      },
      {
        src: media('/outdoor/001-patio/before/side-path.webp'),
        alt: 'The existing side path before the work',
        width: 960,
        height: 1280,
      },
      {
        src: media('/outdoor/001-patio/before/side-entrance.webp'),
        alt: 'The side entrance and garden before the work',
        width: 960,
        height: 1280,
      },
    ],
    videos: [
      {
        src: media('/outdoor/001-patio/after/patio-walkthrough.mp4'),
        poster: media('/outdoor/001-patio/after/patio-finished.webp'),
        description:
          'Walk through the finished side passage and rear patio, showing the paving, edging and area beside the doors. Silent video.',
      },
      {
        src: media('/outdoor/001-patio/after/entrance-walkthrough.mp4'),
        poster: media('/outdoor/001-patio/after/side-path-finished.webp'),
        description:
          'A closer look at the paving along the entrance path, including its border and the patterned tiles beside the door. Silent video.',
      },
    ],
  },
];

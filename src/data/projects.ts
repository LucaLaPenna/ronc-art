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

// Add only approved, genuine completed projects and local image paths.
export const projects: readonly Project[] = [
  {
    slug: 'patio-and-paths',
    title: 'Patio and side paths',
    summary: 'A paved rear patio and side paths with contrasting edging.',
    category: 'Exterior work',
    photos: [
      {
        src: '/images/projects/patio/patio-finished.webp',
        alt: 'Finished rear patio with diagonal paving and a contrasting border',
        width: 1280,
        height: 1280,
        featured: true,
      },
      {
        src: '/images/projects/patio/side-path-finished.webp',
        alt: 'Finished paving continuing along the narrow side passage',
        width: 1280,
        height: 1280,
        featured: true,
      },
      {
        src: '/images/projects/patio/garden-before.webp',
        alt: 'The rear garden before the patio work',
        width: 1280,
        height: 960,
      },
      {
        src: '/images/projects/patio/side-path-before.webp',
        alt: 'The existing side path before the work',
        width: 960,
        height: 1280,
      },
      {
        src: '/images/projects/patio/side-entrance-before.webp',
        alt: 'The side entrance and garden before the work',
        width: 960,
        height: 1280,
      },
    ],
    videos: [
      {
        src: '/videos/projects/patio/patio-walkthrough.mp4',
        poster: '/images/projects/patio/patio-finished.webp',
        description:
          'Walk through the finished side passage and rear patio, showing the paving, edging and area beside the doors. Silent video.',
      },
      {
        src: '/videos/projects/patio/entrance-walkthrough.mp4',
        poster: '/images/projects/patio/side-path-finished.webp',
        description:
          'A closer look at the paving along the entrance path, including its border and the patterned tiles beside the door. Silent video.',
      },
    ],
  },
];

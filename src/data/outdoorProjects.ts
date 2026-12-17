import { mediaUrl } from './media.ts';
import type { Project } from './projects.ts';

export const patioAndPaths: Project = {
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
      src: mediaUrl('/outdoor/001-patio/after/patio-walkthrough-v2.mp4'),
      poster: mediaUrl('/outdoor/001-patio/after/patio-finished.webp'),
      description:
        'Walk through the finished side passage and rear patio, showing the paving, edging and area beside the doors.',
    },
    {
      src: mediaUrl('/outdoor/001-patio/after/entrance-walkthrough-v2.mp4'),
      poster: mediaUrl('/outdoor/001-patio/after/side-path-finished.webp'),
      description:
        'A closer look at the paving along the entrance path, including its border and the patterned tiles beside the door.',
    },
  ],
};

export const gardenPatioAndSidePath: Project = {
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
      src: mediaUrl('/outdoor/002-patio/during/patio-slabs-being-laid-v2.mp4'),
      poster: mediaUrl('/outdoor/002-patio/during/patio-base-levelled.webp'),
      description:
        'The large grey slabs being bedded and spaced outside the doors during the work.',
    },
    {
      src: mediaUrl(
        '/outdoor/002-patio/after/patio-and-path-walkthrough-v2.mp4',
      ),
      poster: mediaUrl('/outdoor/002-patio/after/patio-finished.webp'),
      description:
        'Walk along the finished side path to the rear patio, showing the slabs and the dark block border.',
    },
  ],
};

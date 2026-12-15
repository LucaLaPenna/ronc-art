import { mediaUrl } from './media.ts';
import type { Project } from './projects.ts';

// Supplied as one short, steady video of the finished splashback, with no
// photographs. The project card uses a frame from the video as its cover.
export const geometricKitchenSplashback: Project = {
  slug: 'geometric-kitchen-splashback',
  title: 'Geometric tile kitchen splashback',
  summary:
    'A splashback of grey and white hexagon tiles under the wall units of a modern kitchen, finished with a stepped hexagon edge.',
  category: 'Indoor',
  services: ['tiling'],
  homepageCarousel: false,
  photos: [],
  videoCover: {
    src: mediaUrl(
      '/indoor/006-kitchen-splashback/after/splashback-finished.webp',
    ),
    alt: 'The finished hexagon tile splashback between a white worktop and grey wall units, ending in a stepped hexagon edge',
    width: 720,
    height: 1280,
  },
  videos: [
    {
      src: mediaUrl(
        '/indoor/006-kitchen-splashback/after/splashback-finished.mp4',
      ),
      poster: mediaUrl(
        '/indoor/006-kitchen-splashback/after/splashback-finished.webp',
      ),
      description:
        'The finished splashback, with patterned hexagon tiles running along the worktop, around the sockets and out to a stepped edge.',
    },
  ],
};

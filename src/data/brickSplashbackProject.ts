import { mediaUrl } from './media.ts';
import type { Project } from './projects.ts';

// Supplied as one finished-work video. The website copy is trimmed to the
// kitchen, leaving out the client's dining room and garden, with no audio.
export const kitchenBrickStyleSplashback: Project = {
  slug: 'kitchen-brick-style-splashback',
  title: 'Kitchen brick-style splashback',
  summary:
    'Long white tiles laid in a brick pattern with dark grout, around the sink, along the corner worktop and behind the hob.',
  category: 'Indoor',
  services: ['tiling'],
  photos: [],
  // The poster shows the sink in use, so it stays out of the homepage carousel.
  homepageCarousel: false,
  videoCover: {
    src: mediaUrl(
      '/indoor/007-kitchen-tiling/after/kitchen-splashback-finished.webp',
    ),
    alt: 'Long white brick-pattern tiles with dark grout behind a kitchen sink and tap',
    width: 720,
    height: 1280,
  },
  videos: [
    {
      src: mediaUrl(
        '/indoor/007-kitchen-tiling/after/kitchen-splashback-walkthrough.mp4',
      ),
      poster: mediaUrl(
        '/indoor/007-kitchen-tiling/after/kitchen-splashback-finished.webp',
      ),
      description:
        'A walk along the finished splashback, from the sink and corner worktop to the tiling behind the hob.',
    },
  ],
};

import { mediaUrl } from './media.ts';
import type { Project } from './projects.ts';

export const bathroomTiling: Project = {
  slug: 'bathroom-tiling',
  title: 'Bathroom tiling, bath to shower',
  summary:
    'Wall and floor tiling in a bathroom where the bath made way for a shower, from strip-out to finish.',
  category: 'Indoor',
  services: ['flooring', 'tiling'],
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
      src: mediaUrl('/indoor/001-bathroom-tiling/before/shower-tray-area.webp'),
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
};

export const kitchenSplashbackTiling: Project = {
  slug: 'kitchen-splashback-tiling',
  title: 'Kitchen splashback tiling',
  summary:
    'Patterned splashback tiles around the hob, sink and window, after the old tiles were stripped off.',
  category: 'Indoor',
  services: ['tiling'],
  photos: [
    {
      src: mediaUrl(
        '/indoor/002-kitchen-tiling/before/splashback-stripped.webp',
      ),
      alt: 'The kitchen wall behind the hob before the work, with most of the old tiles stripped off',
      width: 1280,
      height: 1280,
    },
    {
      src: mediaUrl(
        '/indoor/002-kitchen-tiling/after/hob-splashback-finished.webp',
      ),
      alt: 'The finished patterned tile splashback around the hob corner, below the cooker hood',
      width: 1280,
      height: 1280,
      featured: true,
    },
    {
      src: mediaUrl(
        '/indoor/002-kitchen-tiling/after/sink-splashback-finished.webp',
      ),
      alt: 'The finished patterned tiles around the kitchen window, sill and sink',
      width: 1280,
      height: 1280,
    },
  ],
  videos: [
    {
      src: mediaUrl('/indoor/002-kitchen-tiling/during/splashback-tiling.mp4'),
      poster: mediaUrl(
        '/indoor/002-kitchen-tiling/before/splashback-stripped.webp',
      ),
      description:
        'The new patterned tiles going up behind the hob and beside the window during the work.',
    },
  ],
};

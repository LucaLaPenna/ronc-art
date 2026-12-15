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

// Supplied only as two videos, so the gallery shows the videos alone and the
// project card uses the finished video's poster frame.
export const bathroomRenovation: Project = {
  slug: 'bathroom-renovation',
  title: 'Bathroom renovation',
  summary:
    'A bathroom redecorated with new wall and floor tiles, painted walls above the tiling and a new shower enclosure.',
  category: 'Indoor',
  services: ['tiling', 'flooring', 'painting-decorating', 'general-building'],
  homepageCarousel: false,
  photos: [],
  videoCover: {
    src: mediaUrl(
      '/indoor/003-bathroom-renovation/after/bathroom-finished.webp',
    ),
    alt: 'The finished bathroom with patterned black and pink floor tiles, marble-effect wall tiles and a black towel rail',
    width: 720,
    height: 1280,
  },
  videos: [
    {
      src: mediaUrl(
        '/indoor/003-bathroom-renovation/before/bathroom-before.mp4',
      ),
      poster: mediaUrl(
        '/indoor/003-bathroom-renovation/before/bathroom-before.webp',
      ),
      description:
        'The bathroom before the work, with white wall tiles, a green mosaic border and the old shower.',
    },
    {
      src: mediaUrl(
        '/indoor/003-bathroom-renovation/after/bathroom-walkthrough.mp4',
      ),
      poster: mediaUrl(
        '/indoor/003-bathroom-renovation/after/bathroom-finished.webp',
      ),
      description:
        'Walk through the finished bathroom, showing the patterned floor, the marble-effect wall tiles with painted walls above and the new shower enclosure.',
    },
  ],
};

// Supplied as one video, edited by the owner, that runs from strip-out to the
// finished room. It is kept whole rather than split into before and after.
export const fullBathroomRenovation: Project = {
  slug: 'full-bathroom-renovation',
  title: 'Full bathroom renovation',
  summary:
    'A bathroom stripped back to the brickwork and rebuilt, with large tiles on the floor and lower walls, painted walls above and a new shower enclosure.',
  category: 'Indoor',
  services: ['general-building', 'flooring', 'tiling', 'painting-decorating'],
  photos: [],
  videoCover: {
    src: mediaUrl(
      '/indoor/004-bathroom-renovation/after/bathroom-finished-enhanced.webp',
    ),
    alt: 'The finished bathroom with large grey tiles, painted walls above and a black-framed shower enclosure',
    width: 1080,
    height: 1920,
  },
  videos: [
    {
      src: mediaUrl(
        '/indoor/004-bathroom-renovation/after/bathroom-before-and-after.mp4',
      ),
      poster: mediaUrl(
        '/indoor/004-bathroom-renovation/after/bathroom-finished-enhanced.webp',
      ),
      description:
        'The bathroom from strip-out to finish, ending with the new tiling, the painted walls and the black-framed glass shower enclosure.',
    },
  ],
};

// The photographs are cropped around the staircase, which keeps a parcel
// label, a household sign and the storage under the stairs out of frame.
export const stairsRenovation: Project = {
  slug: 'stairs-renovation',
  title: 'Staircase renovation',
  summary:
    'A carpeted staircase stripped back and refinished, with patterned tiles on the risers, dark-stained treads and a white-painted balustrade.',
  category: 'Indoor',
  services: ['tiling', 'painting-decorating'],
  photos: [
    {
      src: mediaUrl(
        '/indoor/005-stairs-renovation/before/stairs-stripped.webp',
      ),
      alt: 'The staircase before the work, with the carpet lifted and the bare timber treads and risers showing',
      width: 960,
      height: 1280,
    },
    {
      src: mediaUrl('/indoor/005-stairs-renovation/after/stairs-finished.webp'),
      alt: 'The finished staircase from the bottom step, with patterned tiles on every riser and dark-stained treads',
      width: 960,
      height: 1280,
      featured: true,
    },
    {
      src: mediaUrl(
        '/indoor/005-stairs-renovation/after/stairs-balustrade.webp',
      ),
      alt: 'The bottom of the finished staircase from the side, with the white-painted balustrade, dark-stained treads and tiled risers',
      width: 960,
      height: 1280,
    },
  ],
  videos: [
    {
      src: mediaUrl('/indoor/005-stairs-renovation/during/stairs-tiling.mp4'),
      poster: mediaUrl(
        '/indoor/005-stairs-renovation/before/stairs-stripped.webp',
      ),
      description:
        'The staircase during the work, with the patterned riser tiles in place and the treads stained dark.',
    },
  ],
};

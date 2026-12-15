# Staircase renovation project

The owner supplied the staircase photographs and video in December 2026 for
the indoor projects list. The project is at `/projects/stairs-renovation/`,
listed under Indoor projects and on the Tiling and Painting & decorating
service pages. Its finished front photo joins the homepage carousel as the
sixth slide.

The project page contains three photographs and one user-controlled video.
The video filmed during the work sits between the before and after
photographs (`src/data/projectMedia.ts`).

Website copies are WebP photographs with source metadata removed and standard
brightness, colour, contrast and sharpening adjustments only. The two
photographs taken from the foot of the stairs are cropped to 960 × 1280
portrait around the staircase, which keeps a parcel label and a household sign
out of frame. The side view is cropped to 960 × 1280 around the bottom of the
balustrade, which keeps the storage under the stairs out of frame. The video is the owner's original
file, uploaded unchanged (720 × 1280 portrait HEVC MP4, 13 s, with its audio;
the site plays it muted). No AI alterations or invented photographs are used.

Media provenance, source folder `wetransfer_renovation-stairs_2026-12-13_2159`:

| Website asset (`indoor/005-stairs-renovation/`) | Source                           |
| ----------------------------------------------- | -------------------------------- |
| `before/stairs-stripped.webp`                   | `20261028_084753.jpg`, cropped   |
| `during/stairs-tiling.mp4`                      | `20261102_114341.mp4`, unchanged |
| `after/stairs-finished.webp`                    | `20261121_111513.jpg`, cropped   |
| `after/stairs-balustrade.webp`                  | `20261121_111505.jpg`, cropped   |

Copy describes the visible work only: the riser tiling, the stained treads and
the painted balustrade. It does not mention dates, location or material
specifications.

The media files are not in Git. Upload them to the media bucket under the keys
above before merging; see `infrastructure/media/README.md`.

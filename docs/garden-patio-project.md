# Garden patio and side path project

The owner supplied the photographs for a second outdoor patio project in
December 2026. The project is at `/projects/garden-patio-and-side-path/`,
listed under Outdoor projects. Its finished patio photo joins the homepage
carousel as the fourth slide.

The project page contains eight photographs and two user-controlled videos,
using the same gallery and video behaviour as the other projects. The video
filmed during the work sits between the before and after photographs; the
finished-work video comes last. Any video whose key is under `during/` is
placed this way (`src/data/projectMedia.ts`).

Website copies are WebP photographs (longest side 1280 px) with source
metadata removed. Videos should be 1080 px H.264 MP4 with audio and metadata
removed, like the other projects. The originals stay outside the repository.
No AI alterations or invented photographs are used.

Media provenance, source folder `wetransfer_patio_2026-12-10_2229`:

| Website asset (`outdoor/002-patio/`)      | Source                |
| ----------------------------------------- | --------------------- |
| `before/house-wall-dug-out.webp`          | `20230522_100148.jpg` |
| `before/garden-cleared.webp`              | `20230522_182232.jpg` |
| `before/old-patio-lifted.webp`            | `20230522_182235.jpg` |
| `before/side-garden-cleared.webp`         | `20230522_182243.jpg` |
| `during/patio-base-levelled.webp`         | `20230524_205019.jpg` |
| `after/patio-finished.webp`               | `20230601_110740.jpg` |
| `after/side-path-finished.webp`           | `20230601_110806.jpg` |
| `after/patio-from-doors.webp`             | `20230601_110846.jpg` |
| `during/patio-slabs-being-laid-v2.mp4`    | `20230529_141512.mp4` |
| `after/patio-and-path-walkthrough-v2.mp4` | `20230605_121110.mp4` |

Copy describes the visible paving and groundwork only. It does not mention
drainage or plumbing, dates, location or material specifications.

The media files are not in Git. Upload them to the media bucket under the keys
above before merging; see `infrastructure/media/README.md`.

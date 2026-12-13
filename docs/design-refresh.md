# Mobile design refresh

The original logo sits on its exact black background. Warm ivory, olive,
stone and bronze carry through the rest of the site. Photography in
`src/assets/concepts` is illustrative artwork from the approved design concept,
not Ronc Art's completed work. It is shown only in preview mode.
Replace it with approved business photographs before public release.

Motion is progressively enhanced, respects reduced motion preferences and
does not hide content when JavaScript is unavailable.

The production build removes emitted `concept-*.webp` assets and rejects
HTML containing concept references or preview labels. The existing approval
file and gated AWS preview and production workflows are unchanged.
No AWS resources or DNS changes are necessary for local review.

## Photo-led hero

The homepage opens with the business name and heading over a full-width
carousel of genuine finished-work photographs, then "See what we do" leads to
services, the service area and the free site visit offer. Slide order follows
the photos marked `featured` in `src/data/projects.ts`; put the strongest first.
Set `homepageCarousel: false` on a project to leave it out of the carousel
(the bathroom project is left out).
Headings use a locally available serif stack; no remote fonts are loaded.

## Service card photos

A service card shows the cover photo of the project named in its
`photoProject` field in `src/data/services.ts`, in every build. Choose a
different project for each service so no photo repeats. Services without a
genuine photo show one unique concept image in preview builds and no image on
the public site.

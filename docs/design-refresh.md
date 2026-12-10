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

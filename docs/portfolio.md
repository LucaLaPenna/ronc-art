# Portfolio content

The portfolio generates static routes from the approved project list in
`src/data/projects.ts`. No project is invented; the initial list is empty.
Place approved, resized WebP or AVIF photographs under
`public/images/projects/<slug>/`, supply accurate alt text and dimensions,
and optionally supply matching before and after photographs with identical
framing. Do not include customer addresses, identifying information or
unapproved faces. Record publication permission separately.

The portfolio overview, project detail layout, responsive gallery and keyboard
operable comparison control are implemented. Actual comparison and gallery
visual verification require approved photos or explicitly synthetic test fixtures.
Before release confirm the original photographs, accessibility, mobile network
performance and no placeholder text on the public website.

## Linking projects to services

Each project lists the services it shows in its `services` field, using the
slugs from `src/data/services.ts`. A project can carry several services, for
example a patio is both `flooring` and `exterior-works`. Every service page
lists its tagged projects under "<service> projects", and each project page
links back to its services. A service with no tagged projects points visitors
to the full portfolio instead. Tags live in the project data, not on the media
bucket, so builds need no AWS access.

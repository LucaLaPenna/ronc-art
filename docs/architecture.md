# Architecture

Astro builds static HTML and CSS. GitHub Actions validates pull requests. Production is planned for private S3 behind CloudFront, using origin access control and HTTPS. The domain stays with 123 Reg. Deployments will use OIDC rather than permanent AWS access keys.

A separately scoped contact Lambda will validate enquiries and send emails through SES. A one-item DynamoDB table numbers enquiries; it stores no enquiry details. Avoid logging submitted personal information.

The first branch establishes the static scaffold only. No trackers, remote font loading, embedded social content, backend or deployment integration is active. Serif and system fonts are temporary until approved self-hosted fonts are added.

## Mobile and desktop styles

The site is designed for phones first. Component styles in `src/components` are the phone and tablet layout. Desktop and large-screen styles live separately in `src/styles/desktop`, and every rule there sits inside `@media (min-width: 1024px)`, so desktop changes cannot alter the phone layout. A unit test (`tests/unit/desktopStyles.test.mjs`) fails if a rule in that folder escapes the breakpoint. Desktop selectors start with `#main` so they outrank Astro's scoped component styles.

On desktop the homepage carousel becomes a centred stack of framed photos with captions and arrows (`featuredProjectCoverflow.ts` and `src/styles/desktop/heroCarousel.css`). Phones keep the full-width swipeable carousel.

Future features: responsive project galleries, accessible carousel and before/after controls, local thumbnails linking to Instagram and TikTok, approved logo and photography, accessibility and browser tests.

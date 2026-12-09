# Mobile browser testing

The Playwright suite builds the actual Astro website and serves its static output locally. Chromium and WebKit each run at six sizes, from a 360 px smartphone to a 1920 px desktop. Touch mode is enabled for smaller viewports.

Run `npm ci`, `npm run test:browser:install` and `npm run test:browser`. The browser test workflow installs the matching browsers and operating system dependencies, and retains a report on failure. The initial dependency lockfile must come from the read-only resolver workflow; commit it and remove that temporary workflow before marking this PR ready.

The baseline covers key content, navigation, overflow, keyboard access and automated axe checks. Later stages extend it for navigation controls, galleries, legal pages, contact validation and performance. No real customer data or external requests are needed. Automated axe checks do not replace manual accessibility review, and browser emulation does not replace physical phone testing.

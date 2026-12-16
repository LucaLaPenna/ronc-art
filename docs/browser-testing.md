# Mobile browser testing

The Playwright suite builds the actual Astro website and serves its static output locally. Chromium and WebKit each run at six sizes, from a 360 px smartphone to a 1920 px desktop. Touch mode is enabled for smaller viewports.

Run `npm ci`, `npm run test:browser:install` and `npm run test:browser`.

GitHub Actions runs six shards in parallel with two workers each. Each shard uses the official Playwright Docker image, which includes Chromium, WebKit and their system libraries. When updating `@playwright/test`, update the image tag in `.github/workflows/browser.yml` to the same version.

To reproduce the first shard locally, run `npm run test:browser -- --shard=1/6`. Change the first number to select another shard.

The Responsive browser tests check combines the shard reports into one HTML report in the `browser-test-results` artifact for seven days. A failed shard fails the check even when the report merges successfully. The `skip-browser-tests` label applies only to pull requests.

The baseline covers key content, navigation, overflow, keyboard access and automated axe checks. Later stages extend it for navigation controls, galleries, legal pages, contact validation and performance. No real customer data or external requests are needed. Automated axe checks do not replace manual accessibility review, and browser emulation does not replace physical phone testing.

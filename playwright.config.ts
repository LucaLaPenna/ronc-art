import { defineConfig } from '@playwright/test';

const viewports = [
  { name: 'small-phone', width: 360, height: 800 },
  { name: 'android', width: 390, height: 844 },
  { name: 'iphone', width: 430, height: 932 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1366, height: 768 },
  { name: 'desktop', width: 1920, height: 1080 },
] as const;

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: viewports.flatMap(({ name, width, height }) =>
    (['chromium', 'webkit'] as const).map((browserName) => ({
      name: `${browserName}-${name}`,
      use: {
        browserName,
        viewport: { width, height },
        hasTouch: width <= 768,
      },
    })),
  ),
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});

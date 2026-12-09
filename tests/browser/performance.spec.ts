import { expect, test } from '@playwright/test';

test('homepage stays within static asset and request budgets', async ({
  page,
}) => {
  const responses = new Map<string, number>();
  const pending: Promise<void>[] = [];
  page.on('response', (response) => {
    if (response.url().startsWith('http://127.0.0.1:4321/')) {
      pending.push(
        response.body().then((body) => {
          responses.set(response.url(), body.byteLength);
        }),
      );
    }
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await Promise.all(pending);
  const bytes = [...responses.values()].reduce((sum, size) => sum + size, 0);
  expect(responses.size).toBeLessThanOrEqual(25);
  expect(bytes).toBeLessThanOrEqual(750_000);
});

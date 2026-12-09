import { expect, test } from '@playwright/test';

test('built pages declare a hash-aware content security policy', async ({
  page,
}) => {
  await page.goto('/');
  const policy = page.locator('meta[http-equiv="content-security-policy" i]');
  await expect(policy).toHaveAttribute('content', /script-src/);
  await expect(policy).toHaveAttribute('content', /object-src 'none'/);
  await expect(policy).toHaveAttribute('content', /sha256-/);
});

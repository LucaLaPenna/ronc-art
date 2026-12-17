import { expect, test } from '@playwright/test';

test('preview enquiry accepts an optional message without sending personal data', async ({
  page,
}) => {
  let requests = 0;
  page.on('request', (request) => {
    if (request.url().endsWith('/api/enquiries')) requests++;
  });
  await page.goto('/');
  const form = page.locator('#enquiry-form');
  await expect(form.getByLabel('Name', { exact: true })).toHaveAttribute(
    'required',
    '',
  );
  await expect(form.getByLabel('Email', { exact: true })).toHaveAttribute(
    'required',
    '',
  );
  const phone = form.getByLabel('Phone number');
  await expect(phone).toHaveAttribute('required', '');
  await expect(
    form.getByLabel('Tell me about your project (optional)'),
  ).not.toHaveAttribute('required', '');
  await form.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(form.getByRole('status')).toContainText(
    'Please correct the 4 highlighted fields.',
  );
  await expect(form.getByLabel('Name', { exact: true })).toBeFocused();
  await expect(
    form.getByLabel('Name', { exact: true }),
  ).toHaveAccessibleDescription('Enter your name.');
  await form.getByLabel('Name', { exact: true }).fill('Example Customer');
  const email = form.getByLabel('Email', { exact: true });
  await email.fill('customer@example');
  await email.blur();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription(/valid email address/);
  await email.fill('customer@example.com');
  await expect(email).not.toHaveAttribute('aria-invalid');
  await phone.fill('123');
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(form.getByRole('status')).toContainText(
    'Please correct the highlighted field.',
  );
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAccessibleDescription(/valid UK phone number/);
  await phone.fill('+44 7700 900123');
  await form.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(form.getByRole('status')).toContainText(
    'Online enquiries are not switched on yet. Please call or email instead.',
  );
  expect(requests).toBe(0);
});

test('message field only resizes vertically and stays inside the contact form', async ({
  page,
}) => {
  for (const width of [320, 375, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const textarea = page.locator('#enquiry-message');
    await expect(textarea).toHaveCSS('resize', 'vertical');
    const bounds = await textarea.evaluate((element) => {
      const field = element.getBoundingClientRect();
      const form = element.closest('form')!.getBoundingClientRect();
      return {
        fieldLeft: field.left,
        fieldRight: field.right,
        formLeft: form.left,
        formRight: form.right,
      };
    });
    expect(bounds.fieldLeft).toBeGreaterThanOrEqual(bounds.formLeft);
    expect(bounds.fieldRight).toBeLessThanOrEqual(bounds.formRight);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width + 1);
  }
});

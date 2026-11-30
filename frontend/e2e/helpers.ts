import { Page, expect } from '@playwright/test';

export async function login(page: Page) {
  const email = process.env.E2E_AUTH_EMAIL || 'operator@case.local';
  const password = process.env.E2E_AUTH_PASSWORD || 'case-test-password';
  await page.goto('/signin');
  // if already redirected/home, fine
  if (!page.url().includes('/signin')) return;
  const emailInput = page.locator('#email');
  if (await emailInput.count()) {
    await emailInput.fill(email);
    await page.locator('#password').fill(password);
    await page.getByRole('button', { name: /Sign in with email/i }).click();
    await page.waitForURL(url => !url.pathname.includes('/signin'), { timeout: 15000 });
  }
}

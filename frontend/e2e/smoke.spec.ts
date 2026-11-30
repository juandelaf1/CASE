import { test, expect } from '@playwright/test';
import { login } from './helpers';

test('main navigation renders key pages', async ({ page }) => {
  await login(page);
  await page.goto('/overview');
  await expect(page.getByRole('complementary').getByText('CASE', { exact: true })).toBeVisible();
  await page.goto('/decision-workspace');
  await expect(page.getByRole('button', { name: /Evaluar caso|Evaluate case/i })).toBeVisible();
  await page.goto('/human-review');
  await expect(page.getByText(/Human Review|Revisión humana/i).first()).toBeVisible();
});

test('all primary screens load', async ({ page }) => {
  await login(page);
  for (const path of ['/overview','/decision-workspace','/human-review','/cases','/audit','/domains','/seismic','/reliability','/settings']) {
    await page.goto(path);
    await expect(page.locator('body')).toBeVisible();
    await expect(page.getByRole('complementary').getByText('CASE', { exact: true })).toBeVisible();
  }
});

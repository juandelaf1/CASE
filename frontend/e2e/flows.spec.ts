import { test, expect } from '@playwright/test';
import { login } from './helpers';

test('decision workspace submits triage and shows result', async ({ page }) => {
  await login(page);
  const domainsResp = page.waitForResponse(r => r.url().includes('/api/case/domains') && r.status() === 200, { timeout: 20000 });
  await page.goto('/decision-workspace');
  await domainsResp;
  const domain = page.getByLabel(/Domain|Dominio/i);
  await expect(domain.locator('option')).not.toHaveCount(1, { timeout: 15000 });
  await domain.selectOption('logistics');
  await page.getByLabel(/Report text|Texto del reporte/i).fill('E2E smoke report: package delayed, customer impact medium.');
  await page.getByRole('button', { name: /Evaluar caso|Evaluate case/i }).click();
  await expect(page.getByText(/Summary|Resumen|Decision result|Resultado|Action|Acción/i).first()).toBeVisible({ timeout: 30000 });
});

test('human review page loads and shows queue or empty state', async ({ page }) => {
  await login(page);
  await page.goto('/human-review');
  await expect(page.getByText(/Human Review/i).first()).toBeVisible();
  await expect(page.getByText(/Pending decisions|Decisiones pendientes|No pending decisions|No hay decisiones pendientes/i).first()).toBeVisible({ timeout: 15000 });
});

test('cases and audit pages load', async ({ page }) => {
  await login(page);
  await page.goto('/cases');
  await expect(page.getByText(/Case Explorer|Cases|Casos/i).first()).toBeVisible();
  await page.goto('/audit');
  await expect(page.getByText(/Audit Trail|Auditoría/i).first()).toBeVisible();
});

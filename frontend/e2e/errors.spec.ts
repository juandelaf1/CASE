import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('case.locale','en'); });
  await login(page);
});

test('HITL shows conflict message on 409', async ({ page }) => {
  await page.route('**/api/case/hitl/pending**', async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ decisions: [{ decision_id: 'dec-409', case_id: 'case-409', domain: 'logistics', action: 'approve', lifecycle: 'under_review', confidence: 0.8 }], count: 1 }) });
  });
  await page.route('**/api/case/hitl/dec-409**', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ decision_id: 'dec-409', case_id: 'case-409', domain: 'logistics', action: 'approve', lifecycle: 'under_review', confidence: 0.8, reason: 'r', evidence_summary: 'e', original_ai_proposal: { action:'approve', urgency:'MEDIUM', confidence:0.8, reason:'r' }, human_override: null }) });
    } else await route.continue();
  });
  await page.route('**/api/case/hitl/dec-409**/approve', async route => {
    await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ error: { status: 409, code: 'CONFLICT', message: 'State changed' } }) });
  });
  await page.goto('/human-review');
  await page.getByText('dec-409').first().click();
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await page.getByRole('button', { name: /^Confirm$/i }).click();
  await expect(page.getByText(/409|Conflict|conflicto/i).first()).toBeVisible({ timeout: 10000 });
});


test('triage shows validation-style error on 422', async ({ page }) => {
  await page.route('**/api/case/domains', async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ domains: ['logistics'] }) });
  });
  await page.route('**/api/case/triage', async route => {
    await route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ error: { status: 422, code: 'VALIDATION', message: 'Invalid payload' } }) });
  });
  await page.goto('/decision-workspace');
  await page.getByLabel(/Domain|Dominio/i).selectOption('logistics');
  await page.getByLabel(/Report text|Texto del reporte/i).fill('test report');
  await page.getByRole('button', { name: /Evaluar caso|Evaluate case/i }).click();
  await expect(page.getByText(/422|Invalid payload|inválid/i).first()).toBeVisible({ timeout: 10000 });
});


test('triage shows error on network failure', async ({ page }) => {
  await page.route('**/api/case/domains', async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ domains: ['logistics'] }) });
  });
  await page.route('**/api/case/triage', async route => { await route.abort('failed'); });
  await page.goto('/decision-workspace');
  await page.getByLabel(/Domain|Dominio/i).selectOption('logistics');
  await page.getByLabel(/Report text|Texto del reporte/i).fill('test report');
  await page.getByRole('button', { name: /Evaluar caso|Evaluate case/i }).click();
  await expect(page.getByText(/error|failed|network|fetch|unavailable/i).first()).toBeVisible({ timeout: 10000 });
});

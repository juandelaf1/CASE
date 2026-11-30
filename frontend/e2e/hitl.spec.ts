import { test, expect, type APIRequestContext } from '@playwright/test';
import { login } from './helpers';

const API = process.env.CASE_API_BASE_URL || 'http://127.0.0.1:18000';

async function createTriage(request: APIRequestContext, suffix: string) {
  const res = await request.post(`${API}/api/v1/triage`, {
    data: {
      domain: 'logistics',
      urgency: 'HIGH',
      report_text: `E2E HITL ${suffix}: Critical shipment delay affecting medical supplies.`,
      evidence: [{ id: `ev-${suffix}`, type: 'text', content: 'Cargo delayed 8h', source: 'ops', confidence: 0.9, extracted_at: '2026-11-30T12:00:00Z' }]
    }
  });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('case.locale','en'); });
  await login(page);
});

test('HITL approve flow', async ({ page, request }) => {
  const d = await createTriage(request, 'approve');
  await page.goto('/human-review');
  await expect(page.getByText(d.decision_id).first()).toBeVisible({ timeout: 15000 });
  await page.getByText(d.decision_id).first().click();
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(page.getByText(/Confirm/i).first()).toBeVisible();
  await page.getByRole('button', { name: /^Confirm$/i }).click();
  await expect(page.getByText(/approved|Action completed/i).first()).toBeVisible({ timeout: 15000 });
});

test('HITL modify flow opens and validates', async ({ page, request }) => {
  const d = await createTriage(request, 'modify');
  await page.goto('/human-review');
  await expect(page.getByText(d.decision_id).first()).toBeVisible({ timeout: 15000 });
  await page.getByText(d.decision_id).first().click();
  await page.getByRole('button', { name: 'Modify', exact: true }).click();
  await expect(page.getByText(/Original vs modification|Modify decision/i).first()).toBeVisible();
  await expect(page.getByLabel(/Reason/i)).toBeVisible();
});


test('HITL reject flow', async ({ page, request }) => {
  const d = await createTriage(request, 'reject');
  await page.goto('/human-review');
  await expect(page.getByText(d.decision_id).first()).toBeVisible({ timeout: 15000 });
  await page.getByText(d.decision_id).first().click();
  await page.getByRole('button', { name: 'Reject', exact: true }).click();
  await page.getByRole('button', { name: /^Confirm$/i }).click();
  await expect(page.getByText(/rejected|Action completed/i).first()).toBeVisible({ timeout: 15000 });
});

test('HITL escalate flow', async ({ page, request }) => {
  const d = await createTriage(request, 'escalate');
  await page.goto('/human-review');
  await expect(page.getByText(d.decision_id).first()).toBeVisible({ timeout: 15000 });
  await page.getByText(d.decision_id).first().click();
  await page.getByRole('button', { name: 'Escalate', exact: true }).click();
  await page.getByRole('button', { name: /^Confirm$/i }).click();
  await expect(page.getByText(/escalated|Action completed/i).first()).toBeVisible({ timeout: 15000 });
});

test('HITL under-review flow', async ({ page, request }) => {
  const d = await createTriage(request, 'underreview');
  await page.goto('/human-review');
  await expect(page.getByText(d.decision_id).first()).toBeVisible({ timeout: 15000 });
  await page.getByText(d.decision_id).first().click();
  await page.getByRole('button', { name: /Under review|En revisión/i }).click();
  await expect(page.getByText(/under_review|Action completed|applied/i).first()).toBeVisible({ timeout: 15000 });
});

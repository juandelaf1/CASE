import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiGet } from './client';

describe('apiGet', () => {
  beforeEach(() => { vi.restoreAllMocks(); });
  it('throws normalized error on non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: { status: 401, code: 'AUTHENTICATION_REQUIRED', message: 'Auth required' } }), { status: 401, headers: {'Content-Type':'application/json'} })));
    await expect(apiGet('/x')).rejects.toMatchObject({ status: 401, code: 'AUTHENTICATION_REQUIRED' });
  });
});

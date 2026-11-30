# CASE Frontend Security Notes

## BFF model
- Next.js Route Handlers under `frontend/src/app/api/case/**/route.ts` act as explicit BFF endpoints.
- No generic proxy route exists. Each route maps to an allowed backend path and method.
- Server credentials are read from server-only env vars: `CASE_API_BASE_URL`, `CASE_API_KEY`.
- API keys must never be exposed as `NEXT_PUBLIC_*`, in browser bundles, localStorage, logs, or error payloads.

## Current limitations
- CASE does not currently provide end-user login/roles/identity in this frontend.
- HITL `actor` is a declared value, not verified identity.
- Because the BFF can hold a privileged server-side API key, **the frontend/BFF must not be exposed publicly without an external access-control layer** (VPN, SSO/reverse proxy auth, IP allowlist, or equivalent).

## Deployment guidance
- Keep deployment private/operator-only until real authentication/authorization exists.
- Use HTTPS, restrictive network access, and secret management for `CASE_API_KEY`.
- Do not enable open public write access to HITL/triage actions.
- Review logs and error handling to ensure no secrets or sensitive internals are returned.

## Error handling
- BFF normalizes backend/network/timeout errors into `{ error: { status, code, message, detail } }`.
- UI should show actionable messages without exposing secrets or stack traces.

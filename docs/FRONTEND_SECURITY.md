# CASE Frontend Security Notes

## BFF model
- Next.js Route Handlers under `frontend/src/app/api/case/**/route.ts` act as explicit BFF endpoints.
- No generic proxy route exists. Each route maps to an allowed backend path and method.
- Server credentials are read from server-only env vars: `CASE_API_BASE_URL`, `CASE_API_KEY`.
- API keys must never be exposed as `NEXT_PUBLIC_*`, in browser bundles, localStorage, logs, or error payloads.

## Authentication and identity (frontend/BFF)
- NextAuth (Auth.js) protects the UI and BFF with configured providers: GitHub, Google, and/or bootstrap Credentials.
- `frontend/src/proxy.ts` enforces authentication for app and BFF routes; unauthenticated users are redirected to `/signin`.
- BFF route handlers require an authenticated session before forwarding to CASE.
- HITL actions override `actor` server-side with the verified session identity (email/name). The HITL actor is no longer a free-text declared field in the UI.

## Current limitations / honest boundaries
- CASE backend API still does not implement end-user identity/roles; backend auth remains API-key based. Frontend auth is a BFF/UI trust boundary, not full end-to-end CASE RBAC.
- Roles in NextAuth are bootstrap-level (`operator` by default) unless integrated with a real IdP/role source.
- Do not treat this as public-internet hardened until: HTTPS, secret management, IdP policy/MFA, audit of verified actor end-to-end in backend, rate limits/WAF, and deployment hardening are in place.

## Deployment guidance
- Configure `AUTH_SECRET` and at least one auth provider before deployment.
- Use HTTPS, restrictive network access, and secret management for `CASE_API_KEY` and auth secrets.
- Prefer OIDC SSO (Google/Microsoft/GitHub) for operator teams; use Credentials only as controlled bootstrap.
- Keep BFF private or behind trusted access controls until backend end-to-end authz/roles are implemented.

## Error handling
- BFF normalizes backend/network/timeout errors into `{ error: { status, code, message, detail } }`.
- UI shows actionable messages without exposing secrets or stack traces.

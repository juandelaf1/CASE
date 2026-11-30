# Streamlit Retirement Inventory

> **Status:** Executed (controlled retirement) — Streamlit removed from active runtime.  
> **Purpose:** Prepare a controlled, authorized retirement of Streamlit after Next.js parity, tests, security/access, Docker, and docs criteria are met.

## Retirement gates (must be true before removal)

- [x] `docs/NEXTJS_PARITY_MATRIX.md` shows critical Streamlit capabilities implemented/validated in Next.js (or explicitly accepted as not migrated with justification).
- [x] Frontend automated tests pass: Vitest/RTL and Playwright E2E for critical flows (baseline: 13 E2E).
- [x] Security/access model defined: NextAuth-protected UI/BFF, verified HITL actor at BFF level; backend end-to-end RBAC still pending, deploy hardened/private.
- [x] Docker/runtime validated (compose config, image build, runtime health/BFF OK with port override).
- [x] Docs updated (operational docs); historical audits preserved as evidence.
- [x] Explicit user authorization received ("EJECUTAR RETIRO STREAMLIT").

## Code/assets to remove or migrate

| Path | Type | Notes |
|------|------|-------|
| `streamlit_app/` | App package | Main Streamlit UI (app, views, components, ui, i18n, client). Remove only after parity confirmed. |
| `tests/unit/test_streamlit_client.py` | Test | Currently ignored/skipped in standard gate; remove or archive with decision. |
| `tests/unit/test_streamlit_boundary.py` | Test | Boundary tests for Streamlit integration; evaluate replacement/retirement when UI removed. |
| `docs/ui/streamlit.md` | Doc | Streamlit UI doc; replace with Next.js frontend docs or mark historical. |
| `streamlit_error.log`, `streamlit_output.log` | Local artifacts | If present/generated locally; should not be committed; clean up. |

## Dependency/config touchpoints

| Path | Change needed |
|------|---------------|
| `pyproject.toml` | Remove `streamlit>=...` dependency if no longer needed. |
| `requirements.txt` | Remove `streamlit>=...` if used for Streamlit deployment. |
| `Dockerfile` | Remove Streamlit install/copy; decide whether demo Docker remains API-only or replaced by Next.js deployment strategy. |
| `docker-entrypoint.sh` | Remove `streamlit`/`both` modes or redesign around Next.js; preserve API behavior as needed. |
| `render.yaml` | Remove/update `RUN_MODE=streamlit` service/config. |
| `.github/workflows/ci.yml` | Update test command if it ignores `test_streamlit_client.py` only because of Streamlit; keep gate meaningful. |
| `AGENTS.md` | Update quality gate/notes if Streamlit-specific ignores are removed. |
| `README.md` | Remove Streamlit quick start/UI references after retirement; keep Next.js as primary UI. |
| `docs/AGENT_CONTEXT.md` | Update status from "Streamlit remains operational" to retired state with evidence. |
| `docs/MODULE_MAP.md` | Update frontend/UI boundary notes. |
| `docs/NEXTJS_PARITY_MATRIX.md` | Mark retirement criteria complete; record removal date/commit. |
| `docs/RUNBOOK_*.md`, `docs/DEVELOPMENT_STATUS.md`, `docs/ROADMAP.md`, `docs/RELEASES.md`, `docs/V3_ECOSYSTEM_PLAN.md`, etc. | Audit and update historical/current references; keep historical audit records intact unless explicitly requested. |

## Quality gate command updates (when removing Streamlit tests)

Current common command:

```bash
pytest tests/ -q --ignore=tests/unit/test_streamlit_client.py
```

After retirement, evaluate:
- remove the ignore if `test_streamlit_client.py` is deleted;
- decide fate of `test_streamlit_boundary.py` (delete, replace with Next.js/BFF boundary tests, or keep as historical if still relevant);
- update CI, AGENTS, README, runbooks, and audit scripts.

## Documentation/reference audit

High-reference docs found by grep include: `README.md`, `AGENTS.md`, `docs/AGENT_CONTEXT.md`, `docs/NEXTJS_PARITY_MATRIX.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT_STATUS.md`, `docs/ROADMAP.md`, `docs/RELEASES.md`, `docs/RUNBOOK_DEV_LOCAL.md`, `docs/RUNBOOK_DEPLOYMENT_SECURE.md`, `docs/RUNBOOK_STRICT_SINGLE_CONSUMER.md`, `docs/V3_ECOSYSTEM_PLAN.md`, `docs/V4_PROPOSAL.md`, `docs/PHASE3_PROPOSAL.md`, `docs/case-study.md`, and historical audit files under `docs/audits/`.

**Rule:** Do not rewrite historical audit evidence; add a retirement note or update current operational docs as appropriate.

## Suggested removal sequence (after authorization)

1. Confirm parity matrix + tests + Docker + security/access evidence.
2. Create retirement branch/PR scope (authorized).
3. Remove Streamlit app/deps/scripts/Docker entrypoint modes.
4. Update tests/CI/quality gates.
5. Update current docs/runbooks; annotate historical audits only where necessary.
6. Run full gates and smoke checks.
7. Commit/push only with explicit authorization.

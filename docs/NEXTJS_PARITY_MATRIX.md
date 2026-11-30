# CASE Next.js / Streamlit Parity Matrix

**Date:** 2026-11-27  
**Reference commit:** `48adb1d` (frontend scaffold)  
**Status:** In progress — Next.js is primary migration target; Streamlit remains operational.

## Legend
- **Implemented**: Available in Next.js and connected to real backend/contracts.
- **Partial**: Present but incomplete coverage/UX/tests.
- **Streamlit only**: Exists in Streamlit, not yet in Next.js.
- **Experimental/Isolated**: Exists in repo but not a real connected CASE capability.
- **Redundant/Out of scope**: Not required for CASE product parity.

## Matrix

| Capability | Streamlit | Next.js | Status | Notes |
|---|---:|---:|---|---|
| Overview / Control Room | Yes | Yes | Partial | Next.js shows real health/domains/providers/cases/HITL counts; does not replicate all Streamlit charts/funnels yet. |
| Decision Workspace / Triage | Yes | Yes | Implemented (baseline) | Real `/api/v1/triage` via BFF; form validation, error states, result panels, E2E submit/422/network failure covered. |
| Human Review queue/detail/actions | Yes | Yes | Implemented (baseline) | Approve/reject/escalate/under-review/modify implemented; modify comparison present; 409/422/error UX and i18n improved; E2E covers core flows. |
| HITL Modify | Partial | Yes | Partial | Uses real `/api/v1/hitl/{id}/modify` contract; needs more field-level contract hints and audit visibility. |
| Cases | Yes | Yes | Partial | Real `/api/v1/cases` list/detail; pagination basic; no backend-unsupported filters added. |
| Audit Trail | Yes | Yes | Partial | Real `/api/v1/audit/{case_id}` timeline by case_id; no global search (backend does not expose it). |
| Domain Intelligence | Partial | Yes | Partial | Shows 7 registered domains from `/domains` + doc-based static descriptions; no invented KPIs. |
| Seismic Intelligence | Yes | Yes | Partial | Real USGS adapter health/events through CASE BFF; table view, no map yet. |
| Reliability & Providers | Yes | Yes | Partial | Real health/providers and comparison action; no invented circuit-breaker/latency history metrics. |
| Settings | Partial | Yes | Partial | Language preference and non-sensitive env info only; no secrets/users/roles. |
| Evaluation / Counterfactual / Architecture pages | Yes | No | Streamlit only | Evaluate/counterfactual/architecture are Streamlit/demo surfaces; migrate only if real supported value is confirmed. |
| Provider Lab / Comparison UI | Yes | Partial | Partial | Basic comparison form exists in Reliability; not full lab parity. |
| I18N ES/EN | No | Partial | Implemented (baseline) | Modular ES/EN dictionaries, toggle with localStorage persistence, key screens/error states/loading/empty translated. Minor copy polish may remain. |
| BFF explicit route handlers | No | Yes | Implemented | Explicit `/api/case/*` handlers, server-side env key, no generic proxy. Accepted deployment: private/operator-only behind external access control. |
| Tests (Vitest/RTL/Playwright) | Limited | Partial | Partial | Vitest 8 files/10 tests PASS; Playwright 13 E2E PASS (9 screens, triage submit, HITL approve/reject/escalate/under-review/modify, 409, 422, network failure). Timeout/offline browser simulation and broader edge cases still pending. |
| Docker Next.js integration | No | Partial | Partial | Additive `frontend/Dockerfile`, `frontend/.dockerignore`, `docker-compose.nextjs.yml` created; standalone Next output enabled. `docker compose config` validated; `up --build` built images. Runtime validated with port override (18000/13000, 8000 occupied by external project): API `/health` OK, frontend `/overview` 200, BFF `/api/case/health` OK; then `down` cleaned up. Existing demo untouched. |

## Streamlit retirement criteria status

| Criterion | Status | Evidence / Notes |
|---|---|---|
| Functional parity for critical flows | Baseline met | Overview, Triage, HITL, Cases, Audit, Domains, Seismic, Reliability, Settings implemented with real backend data. |
| Automated tests | Baseline met | Vitest 8 files/10 tests PASS; Playwright 13 E2E PASS. |
| Security/access | Met (private model) | BFF server-only secrets, explicit handlers, no `NEXT_PUBLIC_*`. Accepted: private/operator-only behind external access control; not public without real CASE auth. |
| Docker/deployment validation | Baseline met | Compose config validated; images build; runtime validated with port override (API health, frontend 200, BFF health OK). |
| Documentation | Baseline met | README, AGENT_CONTEXT, MODULE_MAP, FRONTEND_SECURITY, parity matrix, retirement inventory updated. |

**Retirement readiness:** Ready for **controlled retirement execution** once user gives final explicit confirmation. Execute per `docs/STREAMLIT_RETIREMENT_INVENTORY.md`.

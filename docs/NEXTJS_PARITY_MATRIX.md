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
| Decision Workspace / Triage | Yes | Yes | Partial | Real `/api/v1/triage` via BFF. Needs fuller validation UX, i18n coverage, richer result panels. |
| Human Review queue/detail/actions | Yes | Yes | Partial | Approve/reject/escalate/under-review/modify implemented; modify comparison present. Needs stronger 400/409 UX, tests, full i18n. |
| HITL Modify | Partial | Yes | Partial | Uses real `/api/v1/hitl/{id}/modify` contract; needs more field-level contract hints and audit visibility. |
| Cases | Yes | Yes | Partial | Real `/api/v1/cases` list/detail; pagination basic; no backend-unsupported filters added. |
| Audit Trail | Yes | Yes | Partial | Real `/api/v1/audit/{case_id}` timeline by case_id; no global search (backend does not expose it). |
| Domain Intelligence | Partial | Yes | Partial | Shows 7 registered domains from `/domains` + doc-based static descriptions; no invented KPIs. |
| Seismic Intelligence | Yes | Yes | Partial | Real USGS adapter health/events through CASE BFF; table view, no map yet. |
| Reliability & Providers | Yes | Yes | Partial | Real health/providers and comparison action; no invented circuit-breaker/latency history metrics. |
| Settings | Partial | Yes | Partial | Language preference and non-sensitive env info only; no secrets/users/roles. |
| Evaluation / Counterfactual / Architecture pages | Yes | No | Streamlit only | Evaluate/counterfactual/architecture are Streamlit/demo surfaces; migrate only if real supported value is confirmed. |
| Provider Lab / Comparison UI | Yes | Partial | Partial | Basic comparison form exists in Reliability; not full lab parity. |
| I18N ES/EN | No | Partial | Partial | Modular ES/EN dictionaries, toggle with localStorage persistence, key screens and error states translated; fine-grain sweep still pending. |
| BFF explicit route handlers | No | Yes | Implemented | Explicit `/api/case/*` handlers, server-side env key, no generic proxy. |
| Tests (Vitest/RTL/Playwright) | Limited | Partial | Partial | Vitest 8 files/10 tests PASS; Playwright 13 E2E PASS (9 screens, triage submit, HITL approve/reject/escalate/under-review/modify, 409, 422, network failure). Timeout/offline browser simulation and broader edge cases still pending. |
| Docker Next.js integration | No | Partial | Partial | Additive `frontend/Dockerfile`, `frontend/.dockerignore`, `docker-compose.nextjs.yml` created; standalone Next output enabled. `docker compose config` validated; `up --build` built images. Runtime validated with port override (18000/13000, 8000 occupied by external project): API `/health` OK, frontend `/overview` 200, BFF `/api/case/health` OK; then `down` cleaned up. Existing demo untouched. |

## Streamlit retirement criteria status
See user-provided criteria in phase plan. **Not ready for retirement.** Streamlit remains operational until parity, tests, security/access, Docker/docs, and validation are complete.

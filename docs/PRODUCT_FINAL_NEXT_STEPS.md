# CASE — Producto Final: Pasos Siguientes

> Estado: frontend Next.js es la UI primaria, Streamlit retirado, auth frontend/BFF implementada con NextAuth (GitHub/Google/Credentials), HITL actor verificado en BFF/UI.  
> Límite honesto: el backend CASE sigue con auth por API key y sin RBAC/identidad de usuario end-to-end.

## 0) Antes de cerrar / checklist rápido
- [x] Cambios commiteados y pusheados en `master`.
- [x] Quality gates validados: `pytest 866 passed, 7 skipped`, `ruff` PASS, `mypy` PASS, frontend build PASS, Vitest 8/10 PASS, Playwright 13/13 PASS.
- [ ] Configurar secretos reales en entorno (no commitear `.env.local` ni secretos).
- [ ] Elegir proveedor de identidad para producción (OIDC recomendado).

## 1) Configurar auth de producción (frontend/BFF)
Configurar en `frontend/.env.local` o secret manager:

```env
CASE_API_BASE_URL=http://localhost:8000
CASE_API_KEY=...
AUTH_SECRET=<secreto-largo-aleatorio>
AUTH_URL=https://tu-dominio

# OIDC recomendado (elegir uno o varios)
AUTH_GITHUB_ID=...
AUTH_GITHUB_SECRET=
# o
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=

# Bootstrap temporal (solo si no hay IdP; no recomendado como solución final)
AUTH_CREDENTIALS_EMAIL=
AUTH_CREDENTIALS_PASSWORD=
AUTH_CREDENTIALS_NAME=Operator
AUTH_CREDENTIALS_ROLE=operator
```

Checklist:
- [ ] `AUTH_SECRET` fuerte y rotado por entorno.
- [ ] Callback URLs configuradas en el IdP (`/api/auth/callback/<provider>`).
- [ ] MFA/políticas de acceso en IdP.
- [ ] Deshabilitar Credentials en producción si ya existe OIDC.

## 2) Hardening de despliegue
- [ ] HTTPS obligatorio.
- [ ] Secret manager (no secretos en repo/CI logs).
- [ ] WAF / rate limiting / protección DDoS básica.
- [ ] Logs, métricas, alertas y trazabilidad.
- [ ] Backups y verificación de restore para `case_audit.db`/volumen.
- [ ] Revisar `docker-compose.nextjs.yml` o plataforma de deploy con vars auth.

## 3) Backend end-to-end RBAC/identidad (pendiente estructural)
Objetivo: que CASE backend valide identidad y roles, no solo API key.

- [ ] Definir modelo de roles/scopes: `viewer`, `operator`, `hitl_reviewer`, `admin`.
- [ ] Validar JWT/OIDC o sesión firmada en FastAPI/BFF->backend.
- [ ] Propagar identidad verificada a auditoría/HITL (no solo actor declarado por cliente).
- [ ] Aplicar autorización por endpoint (triage, HITL, audit, etc.).
- [ ] Tests de autorización/denegación y regresión.
- [ ] Actualizar docs de seguridad cuando se complete.

## 4) Validación antes de exponer
- [ ] `npm run build` (frontend) PASS.
- [ ] `npx vitest run` (frontend) PASS.
- [ ] `npx playwright test` (frontend e2e) PASS con auth configurada.
- [ ] `pytest tests/ -q`, `ruff check src tests`, `mypy src --ignore-missing-imports` PASS.
- [ ] Prueba manual: login, triage, HITL approve/reject/escalate/modify, audit, logout.
- [ ] Confirmar que no hay secretos en bundle/logs/respuestas.

## Referencias
- `docs/FRONTEND_SECURITY.md`
- `docs/NEXTJS_PARITY_MATRIX.md`
- `docs/AGENT_CONTEXT.md`
- `frontend/.env.example`

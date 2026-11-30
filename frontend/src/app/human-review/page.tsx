"use client";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api/client";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, inputClass, labelClass } from "@/components/ui/primitives";
import { AlertCircle, Loader2, RefreshCw, ShieldAlert, GitCompareArrows } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useSession } from "next-auth/react";
import type { PendingResponse } from "@/types/case";

type Decision = any;
type ModifyPayload = {
  action: "approve" | "reject" | "escalate";
  reason: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  confidence: number;
  evidence_summary: string;
  actor: string;
  notes: string;
  justification: string;
};

function Err({ e, onRefresh }: { e: any; onRefresh?: () => void }) {
  const { t } = useI18n();
  if (!e) return null;
  const status = e.status;
  const hint = status === 409
    ? "El estado cambió concurrentemente. Refresca el detalle antes de reintentar."
    : status === 400
    ? "Solicitud inválida para el estado actual o datos enviados. Revisa el formulario/detalle."
    : status === 422
    ? "Datos inválidos. Verifica campos obligatorios y formato."
    : status === 401 || status === 403
    ? "No autorizado. Verifica credenciales/configuración del entorno."
    : status === 429
    ? "Demasiadas solicitudes. Espera antes de reintentar."
    : status >= 500
    ? "Error del backend. Reintenta o revisa el servicio."
    : null;
  return (
    <div className="rounded-lg border border-critical/30 bg-critical-soft p-3 text-sm text-critical space-y-2">
      <div className="flex gap-2"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><div><div className="font-medium">{e.code || "Error"}{status ? ` (${status})` : ""}</div><div>{e.message || String(e)}</div>{hint && <div className="text-xs text-text-muted mt-1">{hint}</div>}</div></div>
      {onRefresh && <Button variant="secondary" onClick={onRefresh}>{t.common.refresh}</Button>}
    </div>
  );
}

function Field({ label, children, htmlFor }: { label: string; children: React.ReactNode; htmlFor?: string }) {
  return <div><label className={labelClass} htmlFor={htmlFor}>{label}</label>{children}</div>;
}

function fmt(v: unknown) {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(3);
  return String(v);
}

export default function HumanReviewPage() {
  const { t } = useI18n();
  const { data: session } = useSession();
  const sessionActor = String(session?.user?.email || session?.user?.name || "operator");
  const qc = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [justification, setJustification] = useState("");
  const [actionError, setActionError] = useState<any>(null);
  const [confirm, setConfirm] = useState<null | { kind: string; payload?: any }>(null);
  const [modifyOpen, setModifyOpen] = useState(false);
  const [modifyForm, setModifyForm] = useState<ModifyPayload | null>(null);
  const [lastResult, setLastResult] = useState<any>(null);

  const pending = useQuery({ queryKey: ["hitl-pending"], queryFn: () => apiGet<PendingResponse>("/api/case/hitl/pending?limit=50") });
  const detail = useQuery({
    queryKey: ["hitl-detail", selectedId],
    queryFn: () => apiGet<Decision>(`/api/case/hitl/${selectedId}`),
    enabled: !!selectedId,
  });

  const mutate = useMutation({
    mutationFn: async ({ kind, payload }: { kind: string; payload?: any }) => {
      if (!selectedId) throw { message: "No decision selected" };
      const base = { actor: sessionActor, justification };
      if (kind === "under-review") return apiPost(`/api/case/hitl/${selectedId}/under-review`, base);
      if (kind === "approve") return apiPost(`/api/case/hitl/${selectedId}/approve`, base);
      if (kind === "reject") return apiPost(`/api/case/hitl/${selectedId}/reject`, base);
      if (kind === "escalate") return apiPost(`/api/case/hitl/${selectedId}/escalate`, { ...base, escalate_to: payload?.escalate_to || "supervisor" });
      if (kind === "modify") return apiPost(`/api/case/hitl/${selectedId}/modify`, payload);
      throw { message: "Unknown action" };
    },
    onSuccess: async (data) => {
      setLastResult(data);
      setActionError(null); setConfirm(null); setModifyOpen(false);
      await qc.invalidateQueries({ queryKey: ["hitl-pending"] });
      await qc.invalidateQueries({ queryKey: ["hitl-detail", selectedId] });
    },
    onError: (e: any) => setActionError(e),
  });

  const d = detail.data;
  const canAct = !!d && ["ai_proposed", "under_review"].includes(String(d.lifecycle));

  const openModify = () => {
    if (!d) return;
    setActionError(null);
    setLastResult(null);
    setModifyForm({
      action: ["approve", "reject", "escalate"].includes(d.action) ? d.action : "approve",
      reason: d.reason || "",
      urgency: ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(d.urgency) ? d.urgency : "MEDIUM",
      confidence: typeof d.confidence === "number" ? d.confidence : 0.5,
      evidence_summary: d.evidence_summary || "",
      actor: sessionActor || "operator",
      notes: "",
      justification: justification || "",
    });
    setModifyOpen(true);
  };

  const submitModify = () => {
    if (!modifyForm) return;
    setActionError(null);
    if (!modifyForm.reason.trim()) return setActionError({ code: "VALIDATION", message: t.hitl.validationReason });
    if (!modifyForm.justification.trim()) return setActionError({ code: "VALIDATION", message: t.hitl.validationJustification });
    if (modifyForm.confidence < 0 || modifyForm.confidence > 1) return setActionError({ code: "VALIDATION", message: t.hitl.validationConfidence });
    setConfirm({ kind: "modify", payload: { ...modifyForm, actor: sessionActor || "operator" } });
  };

  const comparisonRows = useMemo(() => {
    if (!d) return [];
    const original = d.original_ai_proposal || null;
    const override = d.human_override || null;
    const proposed = modifyForm;
    const rows: { field: string; original: unknown; proposed: unknown; applied: unknown }[] = [];
    const hasAny = original || override || proposed;
    if (!hasAny) return rows;
    rows.push({
      field: "Acción",
      original: original?.action ?? (override?.original_action ?? d.action),
      proposed: proposed?.action ?? "—",
      applied: override ? d.action : "—",
    });
    rows.push({
      field: "Urgencia",
      original: original?.urgency ?? (override?.original_urgency ?? d.urgency),
      proposed: proposed?.urgency ?? "—",
      applied: override ? d.urgency : "—",
    });
    rows.push({
      field: "Confianza",
      original: original?.confidence ?? (override?.original_confidence ?? d.confidence),
      proposed: proposed?.confidence ?? "—",
      applied: override ? d.confidence : "—",
    });
    rows.push({
      field: "Justificación",
      original: original?.reason ?? d.reason,
      proposed: proposed?.justification ?? "—",
      applied: override?.justification ?? "—",
    });
    return rows;
  }, [d, modifyForm]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.operate}</div>
        <h1 className="mt-2 text-2xl font-semibold">{t.hitl.title}</h1>
        <p className="mt-1 text-sm text-text-muted">{t.hitl.subtitle}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t.hitl.pending}</CardTitle>
            <Button variant="ghost" onClick={() => pending.refetch()} aria-label={t.common.refresh}><RefreshCw className="h-4 w-4" /></Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {pending.isLoading && <div className="text-sm text-text-muted">{t.common.loading}</div>}
            <Err e={pending.error as any} />
            {pending.data?.decisions?.length === 0 && <div className="text-sm text-text-muted">{t.hitl.noPending}</div>}
            {pending.data?.decisions?.map((dec: any) => (
              <button key={dec.decision_id} onClick={() => { setSelectedId(dec.decision_id); setActionError(null); setLastResult(null); setModifyOpen(false); }}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${selectedId === dec.decision_id ? "border-teal/40 bg-teal-soft" : "border-border bg-surface-2 hover:bg-surface-3"}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="case-mono text-xs text-text-muted">{dec.decision_id}</div>
                  <Badge tone={dec.lifecycle === "escalated" ? "crit" : "warn"}>{dec.lifecycle}</Badge>
                </div>
                <div className="mt-1 text-sm text-text">{dec.action} · {dec.domain}</div>
                <div className="mt-1 text-xs text-text-muted">confidence {(Number(dec.confidence || 0) * 100).toFixed(0)}%</div>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{t.hitl.detail}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {!selectedId && <div className="text-sm text-text-muted">{t.hitl.select}</div>}
              {selectedId && detail.isLoading && <div className="text-sm text-text-muted">{t.common.loading}</div>}
              <Err e={detail.error as any} onRefresh={() => detail.refetch()} />
              {d && (
                <>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={d.action === "approve" ? "ok" : d.action === "reject" ? "crit" : "warn"}>{d.action}</Badge>
                    <Badge tone="default">{d.domain}</Badge>
                    <Badge tone={["escalated", "rejected"].includes(d.lifecycle) ? "crit" : ["ai_proposed", "under_review"].includes(d.lifecycle) ? "warn" : "ok"}>{d.lifecycle}</Badge>
                    <Badge tone="teal">{(Number(d.confidence || 0) * 100).toFixed(0)}%</Badge>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 text-sm">
                    <div><div className="text-xs uppercase text-text-muted">{t.common.decisionId}</div><div className="case-mono text-xs mt-1 break-all">{d.decision_id}</div></div>
                    <div><div className="text-xs uppercase text-text-muted">{t.cases.caseIdLabel}</div><div className="case-mono text-xs mt-1 break-all">{d.case_id}</div></div>
                  </div>
                  <div><div className="text-xs uppercase text-text-muted mb-1">{t.common.reason}</div><p className="text-sm">{d.reason}</p></div>
                  {d.evidence_summary && <div><div className="text-xs uppercase text-text-muted mb-1">{t.common.evidenceSummary}</div><p className="text-sm text-text-muted">{d.evidence_summary}</p></div>}
                  {d.reliability && <div><div className="text-xs uppercase text-text-muted mb-1">{t.common.reliability}</div><pre className="text-xs bg-[#111a27] border border-border rounded-lg p-3 overflow-auto">{JSON.stringify(d.reliability, null, 2)}</pre></div>}

                  <div className="border-t border-border pt-4 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label={t.common.actor} htmlFor="hitl-actor"><input id="hitl-actor" className={inputClass} value={sessionActor} readOnly disabled title={t.common.verifiedIdentity || "Verified identity"} /></Field>
                      <Field label="Justification"><input className={inputClass} value={justification} onChange={e => setJustification(e.target.value)} placeholder={t.common.justification} /></Field>
                    </div>
                    <Err e={actionError} onRefresh={() => { detail.refetch(); pending.refetch(); }} />
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" disabled={!canAct || mutate.isPending} onClick={() => mutate.mutate({ kind: "under-review" })}>{t.hitl.underReview}</Button>
                      <Button disabled={!canAct || mutate.isPending} onClick={() => setConfirm({ kind: "approve" })}>{t.hitl.approve}</Button>
                      <Button variant="danger" disabled={!canAct || mutate.isPending} onClick={() => setConfirm({ kind: "reject" })}>{t.hitl.reject}</Button>
                      <Button variant="secondary" disabled={!canAct || mutate.isPending} onClick={() => setConfirm({ kind: "escalate", payload: { escalate_to: "supervisor" } })}>{t.hitl.escalate}</Button>
                      <Button variant="secondary" disabled={!canAct || mutate.isPending} onClick={openModify}><GitCompareArrows className="h-4 w-4" />{t.hitl.modify}</Button>
                    </div>
                    {!canAct && <div className="text-xs text-text-dim">{t.hitl.noActions} ({d.lifecycle}).</div>}
                    {mutate.isPending && <div className="text-xs text-text-muted flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Aplicando acción...</div>}
                    {lastResult?.status && <div className="text-xs text-success">{t.hitl.appliedOk}: {String(lastResult.status)}.</div>}
                  </div>

                  {confirm && confirm.kind !== "modify" && (
                    <div className="rounded-lg border border-warning/30 bg-warning-soft p-4 space-y-3">
                      <div className="text-sm font-medium text-warning flex items-center gap-2"><ShieldAlert className="h-4 w-4" />{t.hitl.confirmAction}: {confirm.kind}</div>
                      <p className="text-xs text-text-muted">Esta acción afecta el estado HITL en CASE. Revisa justificación y actor antes de continuar.</p>
                      <div className="flex gap-2">
                        <Button onClick={() => mutate.mutate(confirm)} disabled={mutate.isPending}>{t.common.confirm}</Button>
                        <Button variant="ghost" onClick={() => setConfirm(null)}>{t.common.cancel}</Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {d && modifyOpen && modifyForm && (
            <Card>
              <CardHeader><CardTitle>{t.hitl.modifyTitle}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-text-muted">{t.hitl.modifyHint}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={`${t.common.action} *`} htmlFor="mod-action">
                    <select id="mod-action" className={inputClass} value={modifyForm.action} onChange={e => setModifyForm({ ...modifyForm, action: e.target.value as ModifyPayload["action"] })}>
                      <option value="approve">approve</option><option value="reject">reject</option><option value="escalate">escalate</option>
                    </select>
                  </Field>
                  <Field label={`${t.common.urgency} *`} htmlFor="mod-urgency">
                    <select id="mod-urgency" className={inputClass} value={modifyForm.urgency} onChange={e => setModifyForm({ ...modifyForm, urgency: e.target.value as ModifyPayload["urgency"] })}>
                      {["LOW","MEDIUM","HIGH","CRITICAL"].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </Field>
                  <Field label={`${t.common.confidence} (0-1) *`} htmlFor="mod-confidence"><input id="mod-confidence" className={inputClass} type="number" min={0} max={1} step={0.01} value={modifyForm.confidence} onChange={e => setModifyForm({ ...modifyForm, confidence: Number(e.target.value) })} /></Field>
                  <Field label={`${t.common.actor} *`} htmlFor="mod-actor"><input id="mod-actor" className={inputClass} value={sessionActor} readOnly disabled /></Field>
                </div>
                <Field label={`${t.common.reason} *`} htmlFor="mod-reason"><textarea id="mod-reason" className={inputClass + " min-h-24"} value={modifyForm.reason} onChange={e => setModifyForm({ ...modifyForm, reason: e.target.value })} /></Field>
                <Field label={`${t.common.evidenceSummary} *`} htmlFor="mod-evidence"><textarea id="mod-evidence" className={inputClass + " min-h-20"} value={modifyForm.evidence_summary} onChange={e => setModifyForm({ ...modifyForm, evidence_summary: e.target.value })} /></Field>
                <Field label={`${t.common.justification} *`} htmlFor="mod-justification"><textarea id="mod-justification" className={inputClass + " min-h-20"} value={modifyForm.justification} onChange={e => setModifyForm({ ...modifyForm, justification: e.target.value })} /></Field>
                <Field label={t.common.notes} htmlFor="mod-notes"><textarea id="mod-notes" className={inputClass} value={modifyForm.notes} onChange={e => setModifyForm({ ...modifyForm, notes: e.target.value })} /></Field>
                <Err e={actionError} />
                <div className="flex gap-2">
                  <Button onClick={submitModify} disabled={mutate.isPending}>{t.hitl.reviewAndConfirm}</Button>
                  <Button variant="ghost" onClick={() => { setModifyOpen(false); setConfirm(null); }}>{t.common.cancel}</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {d && (modifyOpen || d.human_override) && comparisonRows.length > 0 && (
            <Card>
              <CardHeader><CardTitle>{t.hitl.compare}</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-xs uppercase text-text-muted border-b border-border">
                      <th scope="col" className="py-2 pr-3">{t.hitl.field}</th><th scope="col" className="py-2 pr-3">{t.hitl.original}</th><th scope="col" className="py-2 pr-3">{t.hitl.requested}</th><th scope="col" className="py-2">{t.hitl.applied}</th>
                    </tr></thead>
                    <tbody>
                      {comparisonRows.map(r => (
                        <tr key={r.field} className="border-b border-border/60 align-top">
                          <td className="py-2 pr-3 text-text-muted">{r.field}</td>
                          <td className="py-2 pr-3">{fmt(r.original)}</td>
                          <td className="py-2 pr-3">{fmt(r.proposed)}</td>
                          <td className="py-2">{fmt(r.applied)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-text-dim">{t.hitl.appliedNote}</p>
              </CardContent>
            </Card>
          )}

          {confirm?.kind === "modify" && modifyForm && (
            <Card>
              <CardContent className="p-4 space-y-3 border border-warning/30 bg-warning-soft rounded-[10px]">
                <div className="text-sm font-medium text-warning flex items-center gap-2"><ShieldAlert className="h-4 w-4" />{t.hitl.confirmModify}</div>
                <p className="text-xs text-text-muted">Se enviará HITL modify al backend con tu identidad verificada. Verifica los valores antes de confirmar.</p>
                <pre className="text-xs bg-[#111a27]/60 border border-border rounded-lg p-3 overflow-auto">{JSON.stringify(confirm.payload, null, 2)}</pre>
                <div className="flex gap-2">
                  <Button onClick={() => mutate.mutate(confirm)} disabled={mutate.isPending}>{t.hitl.confirmModify}</Button>
                  <Button variant="ghost" onClick={() => setConfirm(null)}>{t.common.cancel}</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

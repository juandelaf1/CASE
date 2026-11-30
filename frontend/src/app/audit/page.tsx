"use client";
import { Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { apiGet } from "@/lib/api/client";
import { Card, CardHeader, CardTitle, CardContent, Button, inputClass, labelClass } from "@/components/ui/primitives";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/state";
import { useI18n } from "@/i18n/provider";
import { formatDate } from "@/lib/format";

function AuditContent() {
  const { t, locale } = useI18n();
  const sp = useSearchParams();
  const [caseId, setCaseId] = useState(sp.get("case_id") || "");
  const [submitted, setSubmitted] = useState(sp.get("case_id") || "");
  useEffect(() => { const c = sp.get("case_id"); if (c) { setCaseId(c); setSubmitted(c); } }, [sp]);
  const q = useQuery({ queryKey:["audit",submitted], queryFn: () => apiGet<any>(`/api/case/audit/${encodeURIComponent(submitted)}`), enabled: !!submitted });
  const events = q.data?.events || q.data?.audit_trail || q.data?.items || [];
  return <div className="space-y-6">
    <div><div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.investigate}</div><h1 className="mt-2 text-2xl font-semibold">{t.audit.title}</h1><p className="mt-1 text-sm text-text-muted">{t.audit.subtitle}</p></div>
    <Card><CardContent className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end"><div className="flex-1"><label className={labelClass} htmlFor="audit-case-id">{t.audit.caseId}</label><input id="audit-case-id" className={inputClass} value={caseId} onChange={e=>setCaseId(e.target.value)} placeholder="case-id" /></div><Button onClick={()=>setSubmitted(caseId.trim())} disabled={!caseId.trim()}>{t.audit.load}</Button></CardContent></Card>
    <Card><CardHeader><CardTitle>{t.audit.timeline}</CardTitle></CardHeader><CardContent>
      {!submitted && <div className="text-sm text-text-muted">{t.audit.enterCaseId}</div>}
      {q.isLoading && <LoadingState label={t.common.loading} />}
      {q.error && <ErrorState error={q.error} onRetry={()=>q.refetch()} />}
      {submitted && !q.isLoading && events.length===0 && !q.error && <EmptyState label={t.audit.noEvents} />}
      <div className="space-y-3">{events.map((ev:any, i:number)=>(<div key={ev.event_id || i} className="border-l-2 border-teal/40 pl-4 py-1"><div className="text-xs text-text-muted">{formatDate(ev.timestamp || ev.created_at, locale)} · <span className="case-mono">{ev.event_type || ev.type || "event"}</span></div><div className="text-sm">{ev.decision_id || ev.case_id || ""}</div><pre className="text-xs text-text-muted overflow-auto">{JSON.stringify(ev.details || ev, null, 2)}</pre></div>))}</div>
    </CardContent></Card>
  </div>;
}


function AuditFallback() {
  const { t } = useI18n();
  return <div className="text-sm text-text-muted">{t.common.loading}</div>;
}
export default function AuditPage() {
  return <Suspense fallback={<AuditFallback />}><AuditContent /></Suspense>;
}

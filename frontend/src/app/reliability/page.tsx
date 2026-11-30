"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api/client";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, inputClass, labelClass } from "@/components/ui/primitives";
import { LoadingState, ErrorState } from "@/components/ui/state";
import { useI18n } from "@/i18n/provider";

export default function ReliabilityPage() {
  const { t } = useI18n();
  const health = useQuery({ queryKey:["health"], queryFn:()=>apiGet<any>("/api/case/health") });
  const providers = useQuery({ queryKey:["providers"], queryFn:()=>apiGet<any>("/api/case/providers") });
  const [report, setReport] = useState("Test case for comparison");
  const [domain, setDomain] = useState("logistics");
  const [cmp, setCmp] = useState<any>(null);
  const [cmpErr, setCmpErr] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const runCmp = async () => { setLoading(true); setCmpErr(null); try { setCmp(await apiPost("/api/case/comparison", { report_text: report, domain, urgency:"MEDIUM", evidence:[], providers: [] })); } catch(e:any){ setCmpErr(e); } finally { setLoading(false); } };
  return <div className="space-y-6">
    <div><div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.system}</div><h1 className="mt-2 text-2xl font-semibold">{t.reliability.title}</h1><p className="mt-1 text-sm text-text-muted">{t.reliability.subtitle}</p></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle>{t.reliability.health}</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
        {health.isLoading ? <LoadingState label={t.common.loading} /> : health.error ? <ErrorState error={health.error} onRetry={()=>health.refetch()} /> : <>
          <div className="flex justify-between"><span className="text-text-muted">{t.common.statusLabel}</span><Badge tone={health.data?.status==="ok"?"ok":"warn"}>{health.data?.status}</Badge></div>
          <div className="flex justify-between"><span className="text-text-muted">Database</span><span>{health.data?.database}</span></div>
          <div className="flex justify-between"><span className="text-text-muted">Version</span><span className="case-mono">{health.data?.version}</span></div>
        </>}
      </CardContent></Card>
      <Card><CardHeader><CardTitle>{t.reliability.providers}</CardTitle></CardHeader><CardContent>
        {providers.isLoading ? <LoadingState label={t.common.loading} /> : providers.error ? <ErrorState error={providers.error} onRetry={()=>providers.refetch()} /> : <div className="space-y-2">{(providers.data?.providers||[]).map((p:any)=><div key={p.name} className="flex items-center justify-between rounded border border-border bg-surface-2 px-3 py-2 text-sm"><div><div className="font-medium">{p.name}</div><div className="text-xs text-text-muted">{p.model}</div></div><Badge tone={p.name===providers.data?.active_provider?"teal":"default"}>{p.name===providers.data?.active_provider?(t.common.activeProviderLabel||"active"):(t.common.availableLabel||"available")}</Badge></div>)}</div>}
      </CardContent></Card>
    </div>
    <Card><CardHeader><CardTitle>{t.reliability.comparison}</CardTitle></CardHeader><CardContent className="space-y-3">
      <p className="text-xs text-text-muted">{t.reliability.comparisonNote}</p>
      <div className="grid gap-3 sm:grid-cols-2"><div><label className={labelClass}>{t.reliability.domainLabel}</label><input className={inputClass} value={domain} onChange={e=>setDomain(e.target.value)} /></div><div><label className={labelClass}>{t.reliability.reportLabel}</label><input className={inputClass} value={report} onChange={e=>setReport(e.target.value)} /></div></div>
      <Button onClick={runCmp} disabled={loading}>{loading? t.common.loading : t.reliability.runComparison}</Button>
      {cmpErr && <ErrorState error={cmpErr} />}
      {cmp && <pre className="text-xs bg-[#111a27] border border-border rounded-lg p-3 overflow-auto">{JSON.stringify(cmp, null, 2)}</pre>}
    </CardContent></Card>
  </div>;
}

"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/client";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from "@/components/ui/primitives";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/state";
import { useI18n } from "@/i18n/provider";
import Link from "next/link";

export default function CasesPage() {
  const { t } = useI18n();
  const [offset, setOffset] = useState(0);
  const limit = 20;
  const q = useQuery({ queryKey:["cases",limit,offset], queryFn: () => apiGet<any>(`/api/case/cases?limit=${limit}&offset=${offset}`) });
  const [selected, setSelected] = useState<any>(null);
  return <div className="space-y-6">
    <div><div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.investigate}</div><h1 className="mt-2 text-2xl font-semibold">{t.cases.title}</h1><p className="mt-1 text-sm text-text-muted">{t.cases.subtitle}</p></div>
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t.cases.title}</CardTitle><div className="text-xs text-text-muted">{t.cases.total}: {q.data?.total ?? "—"}</div></CardHeader>
        <CardContent>
          {q.isLoading && <LoadingState label={t.common.loading} />}
          {q.error && <ErrorState error={q.error} onRetry={()=>q.refetch()} />}
          <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase text-text-muted border-b border-border"><th scope="col" className="py-2 pr-2">Case</th><th scope="col" className="py-2 pr-2">{t.common.domain}</th><th scope="col" className="py-2 pr-2">{t.common.action}</th><th scope="col" className="py-2 pr-2">{t.common.lifecycle}</th><th scope="col" className="py-2">{t.common.confidence}</th></tr></thead>
            <tbody>{(q.data?.decisions||[]).map((d:any)=>(<tr key={d.decision_id} className="border-b border-border/60 hover:bg-surface-2 cursor-pointer" onClick={()=>setSelected(d)}><td className="py-2 pr-2 case-mono text-xs">{d.case_id}</td><td className="py-2 pr-2">{d.domain}</td><td className="py-2 pr-2"><Badge tone={d.action==="approve"?"ok":d.action==="reject"?"crit":"warn"}>{d.action}</Badge></td><td className="py-2 pr-2">{d.lifecycle}</td><td className="py-2">{(Number(d.confidence||0)*100).toFixed(0)}%</td></tr>))}
            </tbody></table></div>
          {!q.isLoading && !q.error && (q.data?.decisions||[]).length===0 && <EmptyState label={t.cases.noCases} />}
          <div className="mt-4 flex gap-2"><Button variant="secondary" disabled={offset===0} onClick={()=>setOffset(Math.max(0,offset-limit))}>{t.common.prev}</Button><Button variant="secondary" disabled={(offset+limit)>=Number(q.data?.total||0)} onClick={()=>setOffset(offset+limit)}>{t.common.next}</Button></div>
        </CardContent></Card>
      <Card><CardHeader><CardTitle>{t.cases.detail}</CardTitle></CardHeader><CardContent>
        {!selected ? <div className="text-sm text-text-muted">{t.common.noData}</div> : <div className="space-y-3 text-sm">
          <div><div className="text-xs uppercase text-text-muted">{t.common.decisionId}</div><div className="case-mono text-xs break-all">{selected.decision_id}</div></div>
          <div><div className="text-xs uppercase text-text-muted">{t.cases.caseIdLabel}</div><div className="case-mono text-xs break-all">{selected.case_id}</div></div>
          <div><div className="text-xs uppercase text-text-muted">{t.common.reason}</div><p>{selected.reason}</p></div>
          <div className="flex gap-2"><Link href={`/audit?case_id=${encodeURIComponent(selected.case_id)}`} className="text-teal text-sm hover:underline">{t.cases.openAudit}</Link></div>
          <pre className="text-xs bg-[#111a27] border border-border rounded-lg p-3 overflow-auto">{JSON.stringify(selected, null, 2)}</pre>
        </div>}
      </CardContent></Card>
    </div>
  </div>;
}

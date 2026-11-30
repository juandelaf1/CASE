"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/client";
import { Card, CardHeader, CardTitle, CardContent, Button, inputClass, labelClass, Badge } from "@/components/ui/primitives";
import { LoadingState, ErrorState } from "@/components/ui/state";
import { useI18n } from "@/i18n/provider";
import { formatDate } from "@/lib/format";

export default function SeismicPage() {
  const { t, locale } = useI18n();
  const [minMag, setMinMag] = useState("4.5");
  const [lookback, setLookback] = useState("30");
  const [limit, setLimit] = useState("20");
  const [qs, setQs] = useState("min_magnitude=4.5&lookback_days=30&limit=20");
  const health = useQuery({ queryKey:["seismic-health"], queryFn: () => apiGet<any>("/api/case/seismic/health") });
  const events = useQuery({ queryKey:["seismic-events", qs], queryFn: () => apiGet<any>(`/api/case/seismic/events?${qs}`) });
  return <div className="space-y-6">
    <div><div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.intelligence}</div><h1 className="mt-2 text-2xl font-semibold">{t.seismic.title}</h1><p className="mt-1 text-sm text-text-muted">{t.seismic.subtitle}</p></div>
    <div className="grid gap-4 sm:grid-cols-2"><Card><CardHeader><CardTitle>{t.seismic.health}</CardTitle></CardHeader><CardContent>
      {health.isLoading ? <LoadingState label={t.common.loading} /> : health.error ? <ErrorState error={health.error} onRetry={()=>health.refetch()} /> :
      <div className="space-y-2 text-sm"><div><Badge tone={health.data?.status==="ok"?"ok":"warn"}>{health.data?.status}</Badge></div><div className="text-text-muted">{health.data?.api}</div><div className="text-xs text-text-dim">{t.seismic.source}</div></div>}
    </CardContent></Card>
    <Card><CardHeader><CardTitle>{t.seismic.queryTitle}</CardTitle></CardHeader><CardContent className="space-y-3">
      <div className="grid grid-cols-3 gap-2"><div><label className={labelClass}>{t.seismic.minMag}</label><input className={inputClass} value={minMag} onChange={e=>setMinMag(e.target.value)} /></div><div><label className={labelClass}>{t.seismic.lookback}</label><input className={inputClass} value={lookback} onChange={e=>setLookback(e.target.value)} /></div><div><label className={labelClass}>{t.seismic.limit}</label><input className={inputClass} value={limit} onChange={e=>setLimit(e.target.value)} /></div></div>
      <Button onClick={()=>setQs(`min_magnitude=${encodeURIComponent(minMag)}&lookback_days=${encodeURIComponent(lookback)}&limit=${encodeURIComponent(limit)}`)}>{t.seismic.query}</Button>
    </CardContent></Card></div>
    <Card><CardHeader><CardTitle>{t.seismic.events} ({events.data?.count ?? "—"})</CardTitle></CardHeader><CardContent>
      {events.isLoading && <LoadingState label={t.common.loading} />}
      {events.error && <ErrorState error={events.error} onRetry={()=>events.refetch()} />}
      <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase text-text-muted border-b border-border"><th scope="col" className="py-2 pr-2">{t.seismic.time}</th><th scope="col" className="py-2 pr-2">{t.seismic.mag}</th><th scope="col" className="py-2 pr-2">{t.seismic.place}</th><th scope="col" className="py-2 pr-2">{t.seismic.depth}</th><th scope="col" className="py-2">{t.seismic.id}</th></tr></thead>
      <tbody>{(events.data?.events||[]).map((e:any,i:number)=><tr key={e.id||i} className="border-b border-border/60"><td className="py-2 pr-2 text-xs">{formatDate(e.time || e.timestamp, locale)}</td><td className="py-2 pr-2">{e.magnitude ?? e.mag ?? "—"}</td><td className="py-2 pr-2">{e.place || e.location || "—"}</td><td className="py-2 pr-2">{e.depth_km ?? e.depth ?? "—"}</td><td className="py-2 case-mono text-xs">{e.id || "—"}</td></tr>)}</tbody></table></div>
    </CardContent></Card>
  </div>;
}

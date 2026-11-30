"use client";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/client";
import { Card, CardHeader, CardTitle, CardContent, Badge } from "@/components/ui/primitives";
import { LoadingState, ErrorState } from "@/components/ui/state";
import { useI18n } from "@/i18n/provider";

const DESCRIPTIONS: Record<string,string> = {
  urban_operations: "Operational incidents and service requests in urban/civic contexts.",
  logistics: "Shipment, delivery, and logistics operational triage.",
  infrastructure: "Infrastructure incidents, maintenance, and operational risk signals.",
  seismic_risk: "Seismic risk assessment and earthquake-related operational decisions.",
  real_estate: "Real estate/property operational case assessment.",
  customer_support: "Customer support case triage and response prioritization.",
  supply_chain_disruption: "Supply chain disruption assessment and operational response.",
};

export default function DomainsPage() {
  const { t } = useI18n();
  const q = useQuery({ queryKey:["domains"], queryFn: () => apiGet<any>("/api/case/domains") });
  const domains: string[] = q.data?.domains || [];
  return <div className="space-y-6">
    <div><div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.intelligence}</div><h1 className="mt-2 text-2xl font-semibold">{t.domains.title}</h1><p className="mt-1 text-sm text-text-muted">{t.domains.subtitle}</p></div>
    <Card><CardHeader><CardTitle>{t.domains.registered} ({domains.length || 7})</CardTitle></CardHeader><CardContent>
      {q.isLoading && <LoadingState label={t.common.loading} />}
      {q.error && <ErrorState error={q.error} onRetry={()=>q.refetch()} />}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{domains.map(d => <div key={d} className="rounded-lg border border-border bg-surface-2 p-4"><div className="flex items-center justify-between gap-2"><div className="font-medium">{d}</div><Badge tone="teal">registered</Badge></div><p className="mt-2 text-sm text-text-muted">{DESCRIPTIONS[d] || "Registered domain. See project documentation for details."}</p></div>)}</div>
    </CardContent></Card>
  </div>;
}

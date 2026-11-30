"use client";
import { Card, CardHeader, CardTitle, CardContent, Badge } from "@/components/ui/primitives";
import { useI18n } from "@/i18n/provider";

export default function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  return <div className="space-y-6">
    <div><div className="text-xs uppercase tracking-[0.18em] text-teal">{t.nav.system}</div><h1 className="mt-2 text-2xl font-semibold">{t.settings.title}</h1><p className="mt-1 text-sm text-text-muted">{t.settings.subtitle}</p></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle>{t.settings.language}</CardTitle></CardHeader><CardContent className="flex gap-2">
        {(["es","en"] as const).map(l => <button key={l} onClick={()=>setLocale(l)} className={`px-3 py-2 rounded-lg border text-sm ${locale===l?"border-teal/40 bg-teal-soft text-teal":"border-border text-text-muted"}`}>{l.toUpperCase()}</button>)}
      </CardContent></Card>
      <Card><CardHeader><CardTitle>{t.settings.environment}</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-text-muted">Frontend</span><Badge tone="teal">Next.js</Badge></div>
        <div className="flex justify-between"><span className="text-text-muted">Backend</span><span>FastAPI / CASE Core</span></div>
        <div className="flex justify-between"><span className="text-text-muted">BFF</span><span>Explicit route handlers</span></div>
        <div className="text-xs text-text-dim mt-3">{t.settings.noSecrets}</div>
      </CardContent></Card>
    </div>
  </div>;
}

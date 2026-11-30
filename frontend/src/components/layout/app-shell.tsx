"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Shield, ChevronRight, LogOut } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { navGroups } from "./nav";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { locale, setLocale, t } = useI18n();
  const { data: session } = useSession();
  const labelFor = (href?: string, fallback?: string) => {
    const map: Record<string, string> = {
      "/overview": t.nav.overview, "/decision-workspace": t.nav.workspace, "/human-review": t.nav.hitl,
      "/cases": t.nav.cases, "/audit": t.nav.audit, "/domains": t.nav.domains, "/seismic": t.nav.seismic,
      "/reliability": t.nav.reliability, "/settings": t.nav.settings,
    };
    return (href && map[href]) || fallback || "";
  };
  const groupLabel = (title: string) => ({ Operate: t.nav.operate, Investigate: t.nav.investigate, Intelligence: t.nav.intelligence, System: t.nav.system }[title] || title);

  if (pathname === "/signin") return <>{children}</>;
  return (
    <div className="min-h-screen bg-bg text-text">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-md focus:bg-teal focus:px-3 focus:py-2 focus:text-[#0b141d]">{t.nav.skipToContent}</a>
      <div className="lg:hidden flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-2"><Shield className="h-5 w-5 text-teal" /><span className="font-semibold tracking-wide">CASE</span></div>
        <button onClick={() => setOpen(v=>!v)} className="rounded-md border border-border p-2 text-text-muted hover:text-text" aria-label={open ? t.common.closeMenu : t.common.openMenu}>
          {open ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}
        </button>
      </div>
      <div className="flex">
        <aside className={cn("fixed inset-y-0 left-0 z-40 w-72 border-r border-border bg-[#111a27] px-4 py-5 transition-transform lg:static lg:translate-x-0 flex flex-col", open ? "translate-x-0" : "-translate-x-full")} aria-label="Sidebar">
          <div className="mb-6 flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-soft text-teal"><Shield className="h-5 w-5"/></div>
              <div>
                <div className="text-sm font-semibold tracking-[0.18em] text-text">CASE</div>
                <div className="text-[11px] tracking-wide text-text-muted">{t.nav.platform}</div>
              </div>
            </div>
          </div>
          <div className="mb-6 px-2 flex gap-2">
            {(["es","en"] as const).map(l => (
              <button key={l} onClick={() => setLocale(l)} aria-pressed={locale===l} className={cn("px-2 py-1 text-xs rounded border", locale===l ? "border-teal/40 bg-teal-soft text-teal" : "border-border text-text-muted hover:text-text")}>{l.toUpperCase()}</button>
            ))}
          </div>
          <nav className="space-y-6 flex-1 overflow-y-auto" aria-label="Primary">
            {navGroups.map(group => (
              <div key={group.title}>
                <div className="px-2 pb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-text-dim">{groupLabel(group.title)}</div>
                <div className="space-y-1">
                  {group.items.map(item => {
                    const Icon = item.icon;
                    const active = item.href ? pathname === item.href : false;
                    const label = labelFor(item.href, item.label);
                    if (!item.available || !item.href) {
                      return (
                        <div key={item.label} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-dim/60 cursor-not-allowed">
                          <Icon className="h-4 w-4" />
                          <span className="flex-1">{label}</span>
                          <span className="text-[10px] border border-border rounded px-1.5 py-0.5">{t.nav.phase2}</span>
                        </div>
                      );
                    }
                    return (
                      <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                        className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors", active ? "bg-teal-soft text-teal" : "text-text-muted hover:bg-surface hover:text-text")}>
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{label}</span>
                        {active && <ChevronRight className="h-4 w-4 opacity-60" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
          <div className="mt-auto pt-6 space-y-3">
            {session?.user && (
              <div className="rounded-lg border border-border bg-surface/60 p-3 text-[11px] text-text-muted">
                <div className="font-medium text-text truncate">{session.user.name || session.user.email}</div>
                <div className="truncate">{session.user.email}</div>
                <button onClick={() => signOut({ callbackUrl: "/signin" })} className="mt-2 inline-flex items-center gap-1 text-teal hover:underline"><LogOut className="h-3 w-3" />{t.common.signOut || "Sign out"}</button>
              </div>
            )}
            <div className="rounded-lg border border-border bg-surface/60 p-3 text-[11px] text-text-muted">
              <div className="font-medium text-text">{t.nav.tagline}</div>
              <div>{t.nav.tagline2}</div>
            </div>
          </div>
        </aside>
        {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={()=>setOpen(false)} />}
        <main id="main-content" className="min-h-screen flex-1 lg:ml-0"><div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</div></main>
      </div>
    </div>
  );
}

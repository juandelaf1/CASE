"use client";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="py-16 text-center space-y-4">
      <div className="text-5xl font-semibold text-teal">404</div>
      <h1 className="text-xl font-semibold">{t.common.notFoundTitle || "Page not found"}</h1>
      <p className="text-sm text-text-muted">{t.common.notFoundDesc || "The page you requested does not exist."}</p>
      <Link href="/overview" className="inline-flex rounded-lg bg-teal px-4 py-2 text-sm font-medium text-[#0b141d]">{t.common.goHome || "Go to overview"}</Link>
    </div>
  );
}

"use client";
import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { Button } from "./primitives";
import { useI18n } from "@/i18n/provider";

export function LoadingState({ label }: { label?: string }) {
  const { t } = useI18n();
  return <div className="flex items-center gap-2 text-sm text-text-muted" role="status"><Loader2 className="h-4 w-4 animate-spin" />{label ?? t.common.loading}</div>;
}
export function EmptyState({ label }: { label?: string }) {
  const { t } = useI18n();
  return <div className="flex items-center gap-2 text-sm text-text-muted"><Inbox className="h-4 w-4" />{label ?? t.common.noData}</div>;
}
export function ErrorState({ error, onRetry }: { error: any; onRetry?: () => void }) {
  const { t } = useI18n();
  const message = error?.message || t.common.unexpectedError;
  const code = error?.code ? String(error.code) : "ERROR";
  const statusNum = typeof error?.status === "number" ? error.status : undefined;
  const status = statusNum ? ` (${statusNum})` : "";
  const hint = statusNum === 409 ? t.common.hint409
    : statusNum === 400 ? t.common.hint400
    : statusNum === 422 ? t.common.hint422
    : statusNum === 401 || statusNum === 403 ? t.common.hint401
    : statusNum === 429 ? t.common.hint429
    : statusNum === 504 ? t.common.hint504
    : statusNum && statusNum >= 500 ? t.common.hint5xx
    : null;
  return (
    <div className="rounded-lg border border-critical/30 bg-critical-soft p-4 text-sm text-critical space-y-2" role="alert">
      <div className="flex items-start gap-2"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><div><div className="font-medium">{code}{status}</div><div>{message}</div>{hint && <div className="text-xs text-text-muted mt-1">{hint}</div>}</div></div>
      {onRetry && <Button variant="secondary" onClick={onRetry}>{t.common.retry}</Button>}
    </div>
  );
}

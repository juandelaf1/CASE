import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { Button } from "./primitives";

export function LoadingState({ label = "Cargando..." }: { label?: string }) {
  return <div className="flex items-center gap-2 text-sm text-text-muted"><Loader2 className="h-4 w-4 animate-spin" />{label}</div>;
}
export function EmptyState({ label = "Sin datos" }: { label?: string }) {
  return <div className="flex items-center gap-2 text-sm text-text-muted"><Inbox className="h-4 w-4" />{label}</div>;
}
function hintFor(status?: number) {
  if (status === 409) return "Conflicto de estado: refresca y vuelve a intentarlo.";
  if (status === 400) return "Solicitud inválida para el estado actual o datos enviados.";
  if (status === 422) return "Datos inválidos: revisa los campos requeridos.";
  if (status === 401 || status === 403) return "Acceso no autorizado: revisa configuración/credenciales del entorno.";
  if (status === 429) return "Límite de solicitudes alcanzado: espera antes de reintentar.";
  if (status === 504) return "Tiempo de espera agotado.";
  if (status && status >= 500) return "Error del backend o servicio no disponible.";
  return null;
}
export function ErrorState({ error, onRetry }: { error: any; onRetry?: () => void }) {
  const message = error?.message || "Error inesperado";
  const code = error?.code ? String(error.code) : "ERROR";
  const statusNum = typeof error?.status === "number" ? error.status : undefined;
  const status = statusNum ? ` (${statusNum})` : "";
  const hint = hintFor(statusNum);
  return (
    <div className="rounded-lg border border-critical/30 bg-critical-soft p-4 text-sm text-critical space-y-2">
      <div className="flex items-start gap-2"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><div><div className="font-medium">{code}{status}</div><div>{message}</div>{hint && <div className="text-xs text-text-muted mt-1">{hint}</div>}</div></div>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Reintentar</Button>}
    </div>
  );
}

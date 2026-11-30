import { NextRequest } from "next/server";
import { caseApiFetch, errorResponse } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/server";
export async function GET(req: NextRequest) {
  try {
      const auth = await requireSession();
      if (!auth.ok) return auth.response;
    const sp = new URL(req.url).searchParams;
    const minMagnitude = Number(sp.get("min_magnitude") ?? "4.5");
    const lookbackDays = Number(sp.get("lookback_days") ?? "30");
    const limit = Math.min(Math.max(Number(sp.get("limit") ?? "50"), 1), 200);
    const qs = new URLSearchParams({
      min_magnitude: String(Number.isFinite(minMagnitude) ? minMagnitude : 4.5),
      lookback_days: String(Number.isFinite(lookbackDays) ? Math.max(1, Math.floor(lookbackDays)) : 30),
      limit: String(limit),
    }).toString();
    return Response.json(await caseApiFetch(`/api/v1/seismic/events?${qs}`));
  } catch (e) { return errorResponse(e); }
}

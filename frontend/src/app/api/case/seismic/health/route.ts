import { caseApiFetch, errorResponse } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/server";
export async function GET() {
  try {
      const auth = await requireSession();
      if (!auth.ok) return auth.response; return Response.json(await caseApiFetch("/api/v1/seismic/health")); }
  catch (e) { return errorResponse(e); }
}

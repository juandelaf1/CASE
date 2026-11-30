import { caseApiFetch, errorResponse } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/server";
export async function GET(_: Request, { params }: { params: Promise<{ caseId: string }> }) {
  try {
      const auth = await requireSession();
      if (!auth.ok) return auth.response;
    const { caseId } = await params;
    return Response.json(await caseApiFetch(`/api/v1/cases/${encodeURIComponent(caseId)}`));
  } catch (e) { return errorResponse(e); }
}

import { caseApiFetch, errorResponse } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/server";
export async function GET(_: Request, { params }: { params: Promise<{ decisionId: string }> }) {
  try {
      const auth = await requireSession();
      if (!auth.ok) return auth.response;
    const { decisionId } = await params;
    return Response.json(await caseApiFetch(`/api/v1/hitl/${encodeURIComponent(decisionId)}`));
  } catch (e) { return errorResponse(e); }
}

import { NextRequest } from "next/server";
import { caseApiFetch, errorResponse } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/server";
export async function POST(req: NextRequest, { params }: { params: Promise<{ decisionId: string }> }) {
  try {
      const auth = await requireSession();
      if (!auth.ok) return auth.response;
    const { decisionId } = await params;
    const body = await req.json().catch(() => ({}));
      if (body && typeof body === "object") (body as any).actor = auth.actor;
    return Response.json(await caseApiFetch(`/api/v1/hitl/${encodeURIComponent(decisionId)}/under-review`, {
      method: "POST",
      body: JSON.stringify(body),
      timeoutMs: 30000,
    }));
  } catch (e) { return errorResponse(e); }
}

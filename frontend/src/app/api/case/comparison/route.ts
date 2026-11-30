import { NextRequest } from "next/server";
import { caseApiFetch, errorResponse } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/server";
export async function POST(req: NextRequest) {
  try {
      const auth = await requireSession();
      if (!auth.ok) return auth.response;
    const body = await req.json();
    return Response.json(await caseApiFetch("/api/v1/comparison", { method: "POST", body: JSON.stringify(body), timeoutMs: 60000 }));
  } catch (e) { return errorResponse(e); }
}

import { NextRequest } from "next/server";
import { caseApiFetch, errorResponse } from "@/lib/api/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    return Response.json(await caseApiFetch("/api/v1/comparison", { method: "POST", body: JSON.stringify(body), timeoutMs: 60000 }));
  } catch (e) { return errorResponse(e); }
}

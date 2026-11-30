import "server-only";
import { auth } from "@/auth";

export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    return { ok: false as const, response: Response.json({ error: { status: 401, code: "AUTHENTICATION_REQUIRED", message: "Authentication required" } }, { status: 401 }) };
  }
  const user = session.user as any;
  return { ok: true as const, session, actor: String(user.email || user.name || user.id || "authenticated-user"), role: String(user.role || "operator") };
}

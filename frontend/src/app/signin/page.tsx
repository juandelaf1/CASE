import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { Shield } from "lucide-react";

function hasProviders() {
  return !!(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET)
    || !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)
    || !!(process.env.AUTH_CREDENTIALS_EMAIL && process.env.AUTH_CREDENTIALS_PASSWORD);
}

async function SignInInner({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const session = await auth();
  const sp = await searchParams;
  const callbackUrl = typeof sp.callbackUrl === "string" && sp.callbackUrl.startsWith("/") ? sp.callbackUrl : "/overview";
  if (session?.user) redirect(callbackUrl);
  const configured = hasProviders() && !!process.env.AUTH_SECRET;
  const gh = !!(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
  const google = !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const creds = !!(process.env.AUTH_CREDENTIALS_EMAIL && process.env.AUTH_CREDENTIALS_PASSWORD);

  async function doGitHub() { "use server"; await signIn("github", { redirectTo: callbackUrl }); }
  async function doGoogle() { "use server"; await signIn("google", { redirectTo: callbackUrl }); }
  async function doCredentials(formData: FormData) {
    "use server";
    await signIn("credentials", {
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      redirectTo: callbackUrl,
    });
  }

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-6">
      <div className="w-full max-w-md case-panel p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-soft text-teal"><Shield className="h-6 w-6" /></div>
          <div>
            <div className="text-lg font-semibold tracking-wide">CASE</div>
            <div className="text-xs text-text-muted">Hybrid Intelligence Platform</div>
          </div>
        </div>
        <div>
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="text-sm text-text-muted mt-1">Authenticated access required. HITL actions will use your verified identity.</p>
        </div>
        {sp.error && <div className="rounded-lg border border-critical/30 bg-critical-soft p-3 text-sm text-critical">Authentication failed. Please try again.</div>}
        {!configured && (
          <div className="rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm text-warning space-y-2">
            <div className="font-medium">Auth not configured</div>
            <div className="text-text-muted">Set AUTH_SECRET and at least one provider (GitHub, Google, or Credentials) in frontend environment variables.</div>
          </div>
        )}
        {gh && <form action={doGitHub}><button className="w-full rounded-lg border border-border bg-surface-2 px-4 py-2.5 text-sm font-medium hover:bg-surface-3">Continue with GitHub</button></form>}
        {google && <form action={doGoogle}><button className="w-full rounded-lg border border-border bg-surface-2 px-4 py-2.5 text-sm font-medium hover:bg-surface-3">Continue with Google</button></form>}
        {creds && (
          <form action={doCredentials} className="space-y-3 border-t border-border pt-4">
            <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="w-full rounded-lg border border-border bg-[#111a27] px-3 py-2 text-sm text-text" /></div>
            <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted" htmlFor="password">Password</label><input id="password" name="password" type="password" required className="w-full rounded-lg border border-border bg-[#111a27] px-3 py-2 text-sm text-text" /></div>
            <button className="w-full rounded-lg bg-teal px-4 py-2.5 text-sm font-medium text-[#0b141d] hover:bg-[#33b8b0]">Sign in with email</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function SignInPage(props: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  return <Suspense fallback={<div className="min-h-screen bg-bg text-text flex items-center justify-center">Loading...</div>}><SignInInner {...props} /></Suspense>;
}

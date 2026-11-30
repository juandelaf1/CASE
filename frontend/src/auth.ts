import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

const providers = [];
if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) providers.push(GitHub);
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) providers.push(Google);
if (process.env.AUTH_CREDENTIALS_EMAIL && process.env.AUTH_CREDENTIALS_PASSWORD) {
  providers.push(Credentials({
    name: "Email",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email || "").toLowerCase().trim();
      const password = String(credentials?.password || "");
      const expectedEmail = String(process.env.AUTH_CREDENTIALS_EMAIL || "").toLowerCase().trim();
      const expectedPassword = String(process.env.AUTH_CREDENTIALS_PASSWORD || "");
      const name = process.env.AUTH_CREDENTIALS_NAME || "Operator";
      if (!email || !password) return null;
      if (safeEqual(email, expectedEmail) && safeEqual(password, expectedPassword)) {
        return { id: email, email, name, role: process.env.AUTH_CREDENTIALS_ROLE || "operator" };
      }
      return null;
    },
  }));
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  trustHost: true,
  pages: { signIn: "/signin" },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role || "operator";
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role || "operator";
        session.user.email = (token.email as string) || session.user.email;
        session.user.name = (token.name as string) || session.user.name;
      }
      return session;
    },
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      if (pathname.startsWith("/signin") || pathname.startsWith("/api/auth")) return true;
      return !!session?.user;
    },
  },
});

export function authEnabled() { return providers.length > 0 && !!process.env.AUTH_SECRET; }

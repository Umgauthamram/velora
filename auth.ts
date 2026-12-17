import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import {
  resolveEmailOtpUser,
  resolveGoogleUser,
} from "./lib/auth/identity.ts";
import { verifyEmailOtp } from "./lib/auth/otp.ts";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
    Credentials({
      id: "email-otp",
      name: "Email Code",
      credentials: {
        email: { label: "Email", type: "email" },
        code: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? credentials.email : "";
        const code =
          typeof credentials?.code === "string" ? credentials.code : "";

        if (!email || !code) {
          return null;
        }

        const verified = await verifyEmailOtp({ email, code });
        if (!verified.ok) {
          return null;
        }

        const resolved = await resolveEmailOtpUser(email);
        if (!resolved.ok || resolved.user.status === "suspended") {
          return null;
        }

        return {
          id: resolved.user.id,
          email: resolved.user.email,
          name: resolved.user.displayName ?? undefined,
          role: resolved.user.role,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24-hour demo session lifetime
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider === "email-otp") {
        return Boolean(user?.id);
      }

      if (account?.provider !== "google") {
        return false;
      }

      const email =
        typeof profile?.email === "string" ? profile.email : undefined;
      const emailVerified = Boolean(
        (profile as { email_verified?: boolean } | undefined)?.email_verified
      );

      if (!email || !account.providerAccountId) {
        return "/login?error=GoogleProfileIncomplete";
      }

      const resolved = await resolveGoogleUser({
        providerAccountId: account.providerAccountId,
        email,
        emailVerified,
        name: typeof profile?.name === "string" ? profile.name : null,
      });

      if (!resolved.ok) {
        return `/login?error=${encodeURIComponent(resolved.code)}`;
      }

      if (resolved.user.status === "suspended") {
        return "/login?error=AccountSuspended";
      }

      (account as { veloraUserId?: string; veloraRole?: string }).veloraUserId =
        resolved.user.id;
      (account as { veloraUserId?: string; veloraRole?: string }).veloraRole =
        resolved.user.role;

      return true;
    },
    async jwt({ token, account, user }) {
      const custom = account as
        | { veloraUserId?: string; veloraRole?: string }
        | undefined;
      if (custom?.veloraUserId) {
        token.userId = custom.veloraUserId;
        token.role = custom.veloraRole ?? "user";
      } else if (user?.id) {
        token.userId = user.id;
        token.role = (user as { role?: string }).role ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id =
          typeof token.userId === "string" ? token.userId : undefined;
        (session.user as { id?: string; role?: string }).role =
          typeof token.role === "string" ? token.role : "user";
      }
      return session;
    },
  },
});

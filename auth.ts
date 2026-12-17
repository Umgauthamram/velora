import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import {
  resolveEmailOtpUser,
  resolveGoogleUser,
} from "./lib/auth/identity.ts";
import { verifyEmailOtp } from "./lib/auth/otp.ts";
import {
  createRedisSession,
  revokeRedisSession,
  SESSION_TTL_SECONDS,
} from "./lib/auth/session-store.ts";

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
          sessionVersion: resolved.user.sessionVersion,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: SESSION_TTL_SECONDS,
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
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

      (
        account as {
          veloraUserId?: string;
          veloraRole?: string;
          veloraSessionVersion?: number;
        }
      ).veloraUserId = resolved.user.id;
      (
        account as {
          veloraUserId?: string;
          veloraRole?: string;
          veloraSessionVersion?: number;
        }
      ).veloraRole = resolved.user.role;
      (
        account as {
          veloraUserId?: string;
          veloraRole?: string;
          veloraSessionVersion?: number;
        }
      ).veloraSessionVersion = resolved.user.sessionVersion;

      return true;
    },
    async jwt({ token, account, user }) {
      const custom = account as
        | {
            veloraUserId?: string;
            veloraRole?: string;
            veloraSessionVersion?: number;
          }
        | undefined;

      if (custom?.veloraUserId) {
        const sessionVersion = custom.veloraSessionVersion ?? 1;
        token.userId = custom.veloraUserId;
        token.role = custom.veloraRole ?? "user";
        token.sessionVersion = sessionVersion;
        token.sessionId = await createRedisSession({
          userId: custom.veloraUserId,
          sessionVersion,
        });
      } else if (user?.id) {
        const sessionVersion =
          (user as { sessionVersion?: number }).sessionVersion ?? 1;
        token.userId = user.id;
        token.role = (user as { role?: string }).role ?? "user";
        token.sessionVersion = sessionVersion;
        token.sessionId = await createRedisSession({
          userId: user.id,
          sessionVersion,
        });
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const target = session.user as {
          id?: string;
          role?: string;
          sessionId?: string;
          sessionVersion?: number;
        };
        target.id = typeof token.userId === "string" ? token.userId : undefined;
        target.role = typeof token.role === "string" ? token.role : "user";
        target.sessionId =
          typeof token.sessionId === "string" ? token.sessionId : undefined;
        target.sessionVersion =
          typeof token.sessionVersion === "number" ? token.sessionVersion : 1;
      }
      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && message.token?.sessionId) {
        try {
          await revokeRedisSession(String(message.token.sessionId));
        } catch {
          // Best-effort cleanup during sign-out
        }
      }
    },
  },
});

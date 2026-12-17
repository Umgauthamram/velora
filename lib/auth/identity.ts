import { and, eq } from "drizzle-orm";
import { getDb } from "../db/index.ts";
import { accounts, users } from "../db/schema.ts";

export type GoogleResolutionResult =
  | {
      ok: true;
      user: typeof users.$inferSelect;
      isNewUser: boolean;
    }
  | {
      ok: false;
      code: "EMAIL_NOT_VERIFIED" | "ACCOUNT_LINK_REQUIRED";
      message: string;
    };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isSuperAdminEmail(email: string): boolean {
  const configured = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  if (!configured) {
    return false;
  }
  return normalizeEmail(email) === configured;
}

export async function resolveGoogleUser(params: {
  providerAccountId: string;
  email: string;
  emailVerified: boolean;
  name?: string | null;
}): Promise<GoogleResolutionResult> {
  if (!params.emailVerified) {
    return {
      ok: false,
      code: "EMAIL_NOT_VERIFIED",
      message: "Google account email must be verified.",
    };
  }

  const db = getDb();
  const normalizedEmail = normalizeEmail(params.email);

  const [existingAccount] = await db
    .select()
    .from(accounts)
    .where(
      and(
        eq(accounts.provider, "google"),
        eq(accounts.providerAccountId, params.providerAccountId)
      )
    )
    .limit(1);

  if (existingAccount) {
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, existingAccount.userId))
      .limit(1);

    if (existingUser) {
      if (
        isSuperAdminEmail(existingUser.email) &&
        existingUser.role !== "super_admin"
      ) {
        const [promoted] = await db
          .update(users)
          .set({ role: "super_admin", updatedAt: new Date() })
          .where(eq(users.id, existingUser.id))
          .returning();
        return { ok: true, user: promoted, isNewUser: false };
      }

      return { ok: true, user: existingUser, isNewUser: false };
    }
  }

  // Never merge two existing accounts solely because emails match.
  const [emailConflict] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (emailConflict) {
    return {
      ok: false,
      code: "ACCOUNT_LINK_REQUIRED",
      message:
        "An account with this email already exists. Sign in with your original method to link Google.",
    };
  }

  const role = isSuperAdminEmail(normalizedEmail) ? "super_admin" : "user";
  const [createdUser] = await db
    .insert(users)
    .values({
      email: normalizedEmail,
      displayName: params.name?.trim() || null,
      role,
    })
    .returning();

  await db.insert(accounts).values({
    userId: createdUser.id,
    provider: "google",
    providerAccountId: params.providerAccountId,
  });

  return { ok: true, user: createdUser, isNewUser: true };
}

export async function resolveEmailOtpUser(email: string): Promise<
  | {
      ok: true;
      user: typeof users.$inferSelect;
      isNewUser: boolean;
    }
  | {
      ok: false;
      code: "ACCOUNT_LINK_REQUIRED";
      message: string;
    }
> {
  const db = getDb();
  const normalizedEmail = normalizeEmail(email);

  const [existingAccount] = await db
    .select()
    .from(accounts)
    .where(
      and(
        eq(accounts.provider, "email_otp"),
        eq(accounts.providerAccountId, normalizedEmail)
      )
    )
    .limit(1);

  if (existingAccount) {
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, existingAccount.userId))
      .limit(1);

    if (existingUser) {
      if (
        isSuperAdminEmail(existingUser.email) &&
        existingUser.role !== "super_admin"
      ) {
        const [promoted] = await db
          .update(users)
          .set({ role: "super_admin", updatedAt: new Date() })
          .where(eq(users.id, existingUser.id))
          .returning();
        return { ok: true, user: promoted, isNewUser: false };
      }

      return { ok: true, user: existingUser, isNewUser: false };
    }
  }

  // Never merge two existing accounts solely because emails match.
  const [emailConflict] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (emailConflict) {
    return {
      ok: false,
      code: "ACCOUNT_LINK_REQUIRED",
      message:
        "An account with this email already exists via Google. Continue with Google to sign in.",
    };
  }

  const role = isSuperAdminEmail(normalizedEmail) ? "super_admin" : "user";
  const [createdUser] = await db
    .insert(users)
    .values({
      email: normalizedEmail,
      displayName: null,
      role,
    })
    .returning();

  await db.insert(accounts).values({
    userId: createdUser.id,
    provider: "email_otp",
    providerAccountId: normalizedEmail,
  });

  return { ok: true, user: createdUser, isNewUser: true };
}

export async function updateUserDisplayName(
  userId: string,
  displayName: string
) {
  const db = getDb();
  const trimmed = displayName.trim();
  if (!trimmed || trimmed.length > 80) {
    throw new Error("Display name must be between 1 and 80 characters.");
  }

  const [updated] = await db
    .update(users)
    .set({ displayName: trimmed, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();

  return updated ?? null;
}

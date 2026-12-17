import { requireActiveSession } from "../auth/session.ts";

export async function requireAdminSession(options?: { superAdminOnly?: boolean }) {
  const session = await requireActiveSession();
  if (!session.ok) {
    return {
      ok: false as const,
      status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401,
      code: session.reason === "SERVICE_UNAVAILABLE" ? "SYSTEM_001" : "AUTH_001",
      message: session.message,
    };
  }

  const isSuper = session.user.role === "super_admin";
  const isAdmin = session.user.role === "admin" || isSuper;

  if (options?.superAdminOnly ? !isSuper : !isAdmin) {
    return {
      ok: false as const,
      status: 403,
      code: "AUTH_003",
      message: "You do not have permission to access admin controls.",
    };
  }

  return { ok: true as const, user: session.user };
}

import { describe, expect, it, vi } from "vitest";

const mockRequireActiveSession = vi.fn();

vi.mock("../lib/auth/session.ts", () => ({
  requireActiveSession: () => mockRequireActiveSession(),
}));

import { requireAdminSession } from "../lib/admin/guards.ts";

describe("admin authorization guards", () => {
  it("rejects unauthenticated requests with 401", async () => {
    mockRequireActiveSession.mockResolvedValueOnce({
      ok: false,
      reason: "UNAUTHENTICATED",
      message: "Sign in to continue.",
    });

    const res = await requireAdminSession();
    expect(res).toEqual({
      ok: false,
      status: 401,
      code: "AUTH_001",
      message: "Sign in to continue.",
    });
  });

  it("rejects standard users with 403", async () => {
    mockRequireActiveSession.mockResolvedValueOnce({
      ok: true,
      user: { id: "u1", role: "user" },
    });

    const res = await requireAdminSession();
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(403);
      expect(res.code).toBe("AUTH_003");
    }
  });

  it("allows admin for normal admin routes but restricts superAdminOnly", async () => {
    mockRequireActiveSession.mockResolvedValueOnce({
      ok: true,
      user: { id: "u2", role: "admin" },
    });
    const normalAdmin = await requireAdminSession();
    expect(normalAdmin.ok).toBe(true);

    mockRequireActiveSession.mockResolvedValueOnce({
      ok: true,
      user: { id: "u2", role: "admin" },
    });
    const restricted = await requireAdminSession({ superAdminOnly: true });
    expect(restricted.ok).toBe(false);
    if (!restricted.ok) {
      expect(restricted.status).toBe(403);
    }

    mockRequireActiveSession.mockResolvedValueOnce({
      ok: true,
      user: { id: "u3", role: "super_admin" },
    });
    const superAdmin = await requireAdminSession({ superAdminOnly: true });
    expect(superAdmin.ok).toBe(true);
  });
});

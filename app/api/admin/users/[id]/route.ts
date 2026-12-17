import { NextResponse } from "next/server";
import {
  grantTicketsWithLedger,
  updateAdminUserAccount,
} from "../../../../../lib/admin/actions.ts";
import { requireAdminSession } from "../../../../../lib/admin/guards.ts";
import { assertSameOrigin } from "../../../../../lib/auth/session.ts";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "AUTH_003", message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const guard = await requireAdminSession();
  if (!guard.ok) {
    return NextResponse.json(
      { ok: false, code: guard.code, message: guard.message },
      { status: guard.status }
    );
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    action?: "grant_tickets" | "update_account";
    ticketType?: "image" | "video";
    delta?: number;
    status?: "active" | "suspended" | "generation_paused";
    role?: "user" | "admin" | "super_admin";
    revokeSessions?: boolean;
    reason?: string;
    eventId?: string;
  };

  if (body.action === "grant_tickets") {
    const result = await grantTicketsWithLedger({
      actorId: guard.user.id,
      targetUserId: id,
      ticketType: body.ticketType === "video" ? "video" : "image",
      delta: Number(body.delta ?? 0),
      reason: body.reason ?? "",
      eventId: body.eventId,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  }

  const actorRole =
    guard.user.role === "super_admin" ? "super_admin" : "admin";
  const result = await updateAdminUserAccount({
    actorRole,
    targetUserId: id,
    status: body.status,
    role: body.role,
    revokeSessions: Boolean(body.revokeSessions),
    reason: body.reason ?? "",
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json(result);
}

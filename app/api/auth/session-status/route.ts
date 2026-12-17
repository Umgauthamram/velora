import { NextResponse } from "next/server";
import { requireActiveSession } from "../../../../lib/auth/session.ts";

export async function GET() {
  const result = await requireActiveSession();

  if (!result.ok) {
    const status =
      result.reason === "SERVICE_UNAVAILABLE"
        ? 503
        : result.reason === "SUSPENDED"
          ? 403
          : 401;

    return NextResponse.json(
      {
        authenticated: false,
        reason: result.reason,
        message: result.message,
      },
      { status }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: result.user.id,
      email: result.user.email,
      displayName: result.user.displayName,
      role: result.user.role,
      status: result.user.status,
      theme: result.user.theme,
      imageTickets: result.user.imageTickets,
      videoTickets: result.user.videoTickets,
    },
  });
}

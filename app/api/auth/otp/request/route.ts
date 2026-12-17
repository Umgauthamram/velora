import { NextResponse } from "next/server";
import { requestEmailOtp } from "../../../../../lib/auth/otp.ts";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, code: "INVALID_EMAIL", message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

    const result = await requestEmailOtp({ email, ip });
    if (!result.ok) {
      const status =
        result.code === "COOLDOWN" || result.code === "RATE_LIMITED" ? 429 : 502;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "MAIL_FAILED",
        message: "Try Google or request a new code.",
      },
      { status: 500 }
    );
  }
}

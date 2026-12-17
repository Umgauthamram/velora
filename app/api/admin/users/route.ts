import { NextResponse } from "next/server";
import { listAdminUsers } from "../../../../lib/admin/actions.ts";
import { requireAdminSession } from "../../../../lib/admin/guards.ts";

export async function GET(request: Request) {
  const guard = await requireAdminSession();
  if (!guard.ok) {
    return NextResponse.json(
      { ok: false, code: guard.code, message: guard.message },
      { status: guard.status }
    );
  }

  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const results = await listAdminUsers(q);

  return NextResponse.json({ ok: true, users: results });
}

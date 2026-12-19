import { NextResponse } from "next/server";
import { requireActiveSession } from "../../../lib/auth/session.ts";
import { listOwnedConversations } from "../../../lib/db/ownership.ts";

export async function GET() {
  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const rows = await listOwnedConversations(session.user.id, 30);
    return NextResponse.json({
      conversations: rows.map((row) => ({
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "LOAD_FAILED", message: "Could not load chat history." },
      { status: 500 }
    );
  }
}

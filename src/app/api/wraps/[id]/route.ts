import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  ensureSavedWrapsSchema,
  getSql,
  isDatabaseConfigured,
} from "@/lib/db";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid wrap ID." }, { status: 400 });
  }

  try {
    await ensureSavedWrapsSchema();
    const sql = getSql();
    const deleted = await sql`
      DELETE FROM saved_wraps
      WHERE id = ${numericId} AND user_id = ${session.user.id}
      RETURNING id
    `;
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Wrap not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete wrap right now." },
      { status: 500 }
    );
  }
}

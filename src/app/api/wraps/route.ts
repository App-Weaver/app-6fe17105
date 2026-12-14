import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  ensureSavedWrapsSchema,
  getSql,
  isDatabaseConfigured,
} from "@/lib/db";

const VALID_UNITS = new Set(["in", "cm"]);
const VALID_STYLES = new Set(["standard", "diagonal", "pleated"]);
const VALID_OVERLAPS = new Set(["tight", "standard", "generous"]);

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Set DATABASE_URL in environment variables to save wraps.",
      },
      { status: 503 }
    );
  }

  try {
    await ensureSavedWrapsSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        label,
        length::float AS length,
        width::float AS width,
        height::float AS height,
        unit,
        style,
        overlap_preset AS "overlapPreset",
        roll_width::float AS "rollWidth",
        created_at AS "createdAt"
      FROM saved_wraps
      WHERE user_id = ${session.user.id}
      ORDER BY created_at DESC
      LIMIT 50
    `;
    return NextResponse.json({ wraps: rows });
  } catch {
    return NextResponse.json(
      { error: "Unable to load saved wraps right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Set DATABASE_URL in environment variables to save wraps.",
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const label =
    typeof body.label === "string" ? body.label.trim().slice(0, 80) : "";
  const length = Number(body.length);
  const width = Number(body.width);
  const height = Number(body.height);
  const rollWidth = Number(body.rollWidth);
  const unit = typeof body.unit === "string" ? body.unit : "";
  const style = typeof body.style === "string" ? body.style : "";
  const overlapPreset =
    typeof body.overlapPreset === "string" ? body.overlapPreset : "";

  if (!label) {
    return NextResponse.json(
      { error: "Please enter a name for this box wrap." },
      { status: 400 }
    );
  }

  if (
    !Number.isFinite(length) ||
    length <= 0 ||
    length > 500 ||
    !Number.isFinite(width) ||
    width <= 0 ||
    width > 500 ||
    !Number.isFinite(height) ||
    height <= 0 ||
    height > 500 ||
    !Number.isFinite(rollWidth) ||
    rollWidth <= 0 ||
    rollWidth > 500
  ) {
    return NextResponse.json(
      { error: "Box and roll dimensions must be positive numbers." },
      { status: 400 }
    );
  }

  if (
    !VALID_UNITS.has(unit) ||
    !VALID_STYLES.has(style) ||
    !VALID_OVERLAPS.has(overlapPreset)
  ) {
    return NextResponse.json(
      { error: "Invalid wrapping options." },
      { status: 400 }
    );
  }

  try {
    await ensureSavedWrapsSchema();
    const sql = getSql();
    const [created] = await sql`
      INSERT INTO saved_wraps (
        user_id,
        label,
        length,
        width,
        height,
        unit,
        style,
        overlap_preset,
        roll_width
      )
      VALUES (
        ${session.user.id},
        ${label},
        ${length},
        ${width},
        ${height},
        ${unit},
        ${style},
        ${overlapPreset},
        ${rollWidth}
      )
      RETURNING
        id,
        label,
        length::float AS length,
        width::float AS width,
        height::float AS height,
        unit,
        style,
        overlap_preset AS "overlapPreset",
        roll_width::float AS "rollWidth",
        created_at AS "createdAt"
    `;
    return NextResponse.json({ wrap: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save wrap right now." },
      { status: 500 }
    );
  }
}

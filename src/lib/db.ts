import { neon } from "@neondatabase/serverless";

let schemaInitialized = false;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(process.env.DATABASE_URL);
}

export async function ensureSavedWrapsSchema() {
  if (schemaInitialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS saved_wraps (
      id BIGSERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL,
      length NUMERIC(8, 2) NOT NULL,
      width NUMERIC(8, 2) NOT NULL,
      height NUMERIC(8, 2) NOT NULL,
      unit TEXT NOT NULL CHECK (unit IN ('in', 'cm')),
      style TEXT NOT NULL CHECK (style IN ('standard', 'diagonal', 'pleated')),
      overlap_preset TEXT NOT NULL CHECK (overlap_preset IN ('tight', 'standard', 'generous')),
      roll_width NUMERIC(8, 2) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_saved_wraps_user_id_created
      ON saved_wraps (user_id, created_at DESC)
  `;
  schemaInitialized = true;
}

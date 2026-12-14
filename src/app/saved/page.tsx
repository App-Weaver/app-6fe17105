import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import {
  ensureSavedWrapsSchema,
  getSql,
  isDatabaseConfigured,
} from "@/lib/db";
import {
  SavedWrapsList,
  type SavedWrapRecord,
} from "@/components/SavedWrapsList";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  let wraps: SavedWrapRecord[] = [];
  let dbNotice: string | null = null;

  if (!isDatabaseConfigured()) {
    dbNotice =
      "DATABASE_URL is not configured yet. Configure it in environment variables to store saved box wraps.";
  } else {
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
          created_at::text AS "createdAt"
        FROM saved_wraps
        WHERE user_id = ${session.user.id}
        ORDER BY created_at DESC
        LIMIT 50
      `;
      wraps = rows as unknown as SavedWrapRecord[];
    } catch {
      dbNotice = "Could not load saved boxes right now. Please try again soon.";
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#56615B] hover:text-[#1B5E4B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to wrapping guide
      </Link>

      <div className="mb-6">
        <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
          Saved Boxes
        </h1>
        <p className="mt-1 text-sm text-[#56615B]">
          Signed in as {session.user.email}. Click any saved box to open its
          paper cut blueprint and step-by-step guide.
        </p>
      </div>

      {dbNotice ? (
        <div className="rounded-2xl border border-[#C9963B]/40 bg-[#FBF4E4] p-4 text-sm text-[#6E4F12]">
          {dbNotice}
        </div>
      ) : (
        <SavedWrapsList initialWraps={wraps} />
      )}
    </main>
  );
}

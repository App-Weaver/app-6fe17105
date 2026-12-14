"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2, ArrowUpRight, Box, Loader2 } from "lucide-react";
import {
  OverlapPreset,
  Unit,
  WRAP_STYLES,
  WrapStyle,
  calculateWrappingPlan,
  formatMeasure,
} from "@/lib/wrapping";

export interface SavedWrapRecord {
  id: number;
  label: string;
  length: number;
  width: number;
  height: number;
  unit: Unit;
  style: WrapStyle;
  overlapPreset: OverlapPreset;
  rollWidth: number;
  createdAt: string;
}

interface Props {
  initialWraps: SavedWrapRecord[];
}

export function SavedWrapsList({ initialWraps }: Props) {
  const [wraps, setWraps] = useState<SavedWrapRecord[]>(initialWraps);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/wraps/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setError("Could not delete this saved box.");
      } else {
        setWraps((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      setError("Network error while deleting.");
    } finally {
      setDeletingId(null);
    }
  };

  if (wraps.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E6DDD0] bg-white p-10 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2EE] text-[#1B5E4B]">
          <Box className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-semibold text-[#1E2421]">
          No saved boxes yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#56615B]">
          Enter a box size on the wrapping guide and click Save to keep common
          gift dimensions handy for next time.
        </p>
        <Link
          href="/"
          className="btn-press mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#144738]"
        >
          Open wrapping guide
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#C84B31]/30 bg-[#FBECE8] px-4 py-2.5 text-xs font-medium text-[#9A331E]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {wraps.map((item) => {
          const plan = calculateWrappingPlan({
            length: item.length,
            width: item.width,
            height: item.height,
            unit: item.unit,
            style: item.style,
            overlapPreset: item.overlapPreset,
            rollWidth: item.rollWidth,
          });
          const styleName =
            WRAP_STYLES.find((s) => s.id === item.style)?.name ??
            "Classic Box Wrap";
          const query = new URLSearchParams({
            l: String(item.length),
            w: String(item.width),
            h: String(item.height),
            u: item.unit,
            s: item.style,
            o: item.overlapPreset,
            r: String(item.rollWidth),
          }).toString();

          return (
            <article
              key={item.id}
              className="card-interactive flex flex-col justify-between rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                    {item.label}
                  </h2>
                  <span className="rounded-full bg-[#E6F2EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B5E4B]">
                    {styleName}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-xs text-[#56615B]">
                  Box: {formatMeasure(item.length, item.unit)} ×{" "}
                  {formatMeasure(item.width, item.unit)} ×{" "}
                  {formatMeasure(item.height, item.unit)}
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-[#1B5E4B]">
                  Cut sheet: {formatMeasure(plan.paperWidth, item.unit)} ×{" "}
                  {formatMeasure(plan.paperLength, item.unit)}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E6DDD0] pt-3.5">
                <Link
                  href={`/?${query}`}
                  className="btn-press inline-flex items-center gap-1 rounded-xl bg-[#1B5E4B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#144738]"
                >
                  Open guide
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="rounded-lg p-2 text-[#56615B] hover:bg-[#FBECE8] hover:text-[#C84B31] disabled:opacity-50"
                  aria-label={`Delete ${item.label}`}
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

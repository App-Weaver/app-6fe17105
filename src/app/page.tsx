import React from "react";
import { getServerSession } from "@/lib/auth";
import { WrappingStudio } from "@/components/WrappingStudio";
import type { BoxDimensions, OverlapPreset, Unit, WrapStyle } from "@/lib/wrapping";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function parsePositive(value: string | string[] | undefined, fallback: number): number {
  if (typeof value !== "string") return fallback;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > 300) return fallback;
  return num;
}

export default async function HomePage({ searchParams }: PageProps) {
  const [session, params] = await Promise.all([
    getServerSession(),
    searchParams,
  ]);

  const unit: Unit = params.u === "cm" ? "cm" : "in";
  const style: WrapStyle =
    params.s === "diagonal" || params.s === "pleated" ? params.s : "standard";
  const overlapPreset: OverlapPreset =
    params.o === "tight" || params.o === "generous" ? params.o : "standard";

  const initialDimensions: BoxDimensions = {
    length: parsePositive(params.l, unit === "cm" ? 33 : 13),
    width: parsePositive(params.w, unit === "cm" ? 20 : 8),
    height: parsePositive(params.h, unit === "cm" ? 12.5 : 5),
    unit,
    style,
    overlapPreset,
    rollWidth: parsePositive(params.r, unit === "cm" ? 76 : 30),
  };

  return (
    <WrappingStudio
      initialDimensions={initialDimensions}
      user={session?.user ?? null}
    />
  );
}

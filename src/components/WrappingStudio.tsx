"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ruler,
  Scissors,
  Check,
  Copy,
  Printer,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  LogOut,
  LogIn,
  SlidersHorizontal,
  Lightbulb,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  List,
  Layers,
  Loader2,
  Minus,
  Plus,
} from "lucide-react";
import {
  BOX_PRESETS,
  BoxDimensions,
  OverlapPreset,
  Unit,
  WRAP_STYLES,
  WrapStyle,
  calculateWrappingPlan,
  convertUnitValue,
  formatMeasure,
  formatPlanAsText,
} from "@/lib/wrapping";
import { PaperBlueprintSvg } from "@/components/PaperBlueprintSvg";
import { Box3DPreviewSvg } from "@/components/Box3DPreviewSvg";
import { StepIllustrationSvg } from "@/components/StepIllustrationSvg";
import { GiftTagAssistant } from "@/components/GiftTagAssistant";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/auth";

interface Props {
  initialDimensions: BoxDimensions;
  user: SessionUser | null;
}

export function WrappingStudio({ initialDimensions, user }: Props) {
  const router = useRouter();
  const [dims, setDims] = useState<BoxDimensions>(initialDimensions);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"focus" | "all">("focus");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(
    {}
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copied, setCopied] = useState(false);

  // Optional save-to-account state
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saveLabel, setSaveLabel] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const plan = useMemo(() => calculateWrappingPlan(dims), [dims]);

  // Keep active step index in bounds when style changes step count
  const safeStepIndex = Math.min(activeStepIndex, plan.steps.length - 1);
  const currentStep = plan.steps[safeStepIndex];
  const fmt = (v: number) => formatMeasure(v, dims.unit);

  const handleUnitChange = (nextUnit: Unit) => {
    if (nextUnit === dims.unit) return;
    setDims((prev) => ({
      ...prev,
      unit: nextUnit,
      length: convertUnitValue(prev.length, prev.unit, nextUnit),
      width: convertUnitValue(prev.width, prev.unit, nextUnit),
      height: convertUnitValue(prev.height, prev.unit, nextUnit),
      rollWidth: convertUnitValue(prev.rollWidth, prev.unit, nextUnit),
    }));
  };

  const handleDimInput = (
    field: "length" | "width" | "height" | "rollWidth",
    raw: string
  ) => {
    const parsed = parseFloat(raw);
    setActivePresetId(null);
    if (Number.isNaN(parsed)) {
      setDims((prev) => ({ ...prev, [field]: 0 }));
      return;
    }
    const clamped = Math.min(Math.max(parsed, 0), 300);
    setDims((prev) => ({ ...prev, [field]: clamped }));
  };

  const nudgeDim = (
    field: "length" | "width" | "height",
    delta: number
  ) => {
    setActivePresetId(null);
    setDims((prev) => {
      const step = prev.unit === "in" ? 0.5 : 1;
      const next = Math.max(
        prev.unit === "in" ? 0.5 : 1,
        Math.round((prev[field] + delta * step) * 4) / 4
      );
      return { ...prev, [field]: next };
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = BOX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(presetId);
    setDims((prev) => ({
      ...prev,
      length:
        prev.unit === "in"
          ? preset.lengthIn
          : convertUnitValue(preset.lengthIn, "in", "cm"),
      width:
        prev.unit === "in"
          ? preset.widthIn
          : convertUnitValue(preset.widthIn, "in", "cm"),
      height:
        prev.unit === "in"
          ? preset.heightIn
          : convertUnitValue(preset.heightIn, "in", "cm"),
    }));
  };

  const handleStyleChange = (style: WrapStyle) => {
    setDims((prev) => ({ ...prev, style }));
    setActiveStepIndex(0);
    setCompletedSteps({});
  };

  const toggleStepComplete = (stepId: string) => {
    setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const completedCount = plan.steps.filter((s) => completedSteps[s.id]).length;

  const handleCopyGuide = async () => {
    try {
      await navigator.clipboard.writeText(formatPlanAsText(plan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveWrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveLabel.trim()) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/wraps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: saveLabel.trim(),
          ...dims,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSaveMessage({
          type: "error",
          text: data.error || "Could not save this box wrap.",
        });
      } else {
        setSaveMessage({
          type: "success",
          text: `Saved "${saveLabel.trim()}" to your saved boxes.`,
        });
        setSaveLabel("");
        setShowSaveForm(false);
      }
    } catch {
      setSaveMessage({
        type: "error",
        text: "Network error while saving. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
    } finally {
      router.refresh();
    }
  };

  const boxSummary = `${fmt(dims.length)} × ${fmt(dims.width)} × ${fmt(dims.height)} (${
    WRAP_STYLES.find((s) => s.id === dims.style)?.name ?? "Classic Box Wrap"
  })`;

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E6DDD0]/90 bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B5E4B] text-white shadow-xs">
              <Scissors className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-semibold tracking-tight text-[#1E2421]">
                  WrapCraft
                </span>
                <span className="hidden rounded-full bg-[#E6F2EE] px-2 py-0.5 text-[11px] font-semibold text-[#1B5E4B] sm:inline-flex">
                  No login required
                </span>
              </div>
              <p className="hidden text-xs text-[#56615B] sm:block">
                Exact wrapping paper cuts &amp; step-by-step folding guide
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link
                  href="/saved"
                  className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#D3C5B1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E2421] hover:border-[#1B5E4B] hover:text-[#1B5E4B]"
                >
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#1B5E4B]" />
                  Saved boxes
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="btn-press inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#56615B] hover:bg-[#F4EEE4] hover:text-[#1E2421]"
                  title={`Signed in as ${user.email}`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            ) : (
              <Link
                href="/auth/sign-in"
                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#D3C5B1] bg-white px-3 py-1.5 text-xs font-semibold text-[#56615B] hover:border-[#1B5E4B] hover:text-[#1B5E4B]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in (optional)
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
        {/* Intro Banner */}
        <div className="mb-7 animate-fade-up">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1E2421] sm:text-4xl">
            Wrap any box with crisp corners and zero guesswork.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#56615B] sm:text-base">
            Enter your box&apos;s length, width, and height below to get exact
            paper-cutting measurements, a scaled blueprint, and tailored
            step-by-step folding instructions.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Dimensions & Controls */}
          <section
            aria-label="Box dimensions and wrapping options"
            className="no-print space-y-5 lg:sticky lg:top-20 lg:col-span-5"
          >
            <div className="rounded-3xl border border-[#E6DDD0] bg-white p-5 shadow-xs sm:p-6 animate-fade-up">
              {/* Top row: Label + Unit Toggle */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-[#1B5E4B]" />
                  <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                    Box Dimensions
                  </h2>
                </div>
                <div
                  role="group"
                  aria-label="Measurement unit"
                  className="inline-flex rounded-xl bg-[#F4EEE4] p-1"
                >
                  {(["in", "cm"] as Unit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => handleUnitChange(u)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                        dims.unit === u
                          ? "bg-[#1B5E4B] text-white shadow-xs"
                          : "text-[#56615B] hover:text-[#1E2421]"
                      }`}
                    >
                      {u === "in" ? "Inches (in)" : "Centimeters (cm)"}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3D Box Preview */}
              <div className="mb-5 rounded-2xl border border-[#E6DDD0]/80 bg-[#FAF7F2] px-3 py-2">
                <Box3DPreviewSvg
                  length={dims.length}
                  width={dims.width}
                  height={dims.height}
                  unit={dims.unit}
                />
              </div>

              {/* L / W / H Numeric Inputs */}
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { key: "length", label: "Length (L)" },
                    { key: "width", label: "Width (W)" },
                    { key: "height", label: "Height (H)" },
                  ] as const
                ).map(({ key, label }) => (
                  <div key={key}>
                    <label
                      htmlFor={`dim-${key}`}
                      className="mb-1.5 block text-xs font-semibold text-[#1E2421]"
                    >
                      {label}
                    </label>
                    <div className="flex items-center overflow-hidden rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 focus-within:border-[#1B5E4B] focus-within:bg-white">
                      <button
                        type="button"
                        onClick={() => nudgeDim(key, -1)}
                        aria-label={`Decrease ${label}`}
                        className="px-2 py-2.5 text-[#56615B] hover:bg-[#F4EEE4] hover:text-[#1E2421]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        id={`dim-${key}`}
                        type="number"
                        inputMode="decimal"
                        step={dims.unit === "in" ? "0.25" : "0.5"}
                        min="0.5"
                        max="300"
                        value={dims[key] || ""}
                        onChange={(e) => handleDimInput(key, e.target.value)}
                        className="w-full min-w-0 bg-transparent py-2 text-center font-mono text-sm font-semibold text-[#1E2421] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => nudgeDim(key, 1)}
                        aria-label={`Increase ${label}`}
                        className="px-2 py-2.5 text-[#56615B] hover:bg-[#F4EEE4] hover:text-[#1E2421]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Presets */}
              <div className="mt-5">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#56615B]">
                  Quick box sizes
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {BOX_PRESETS.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.id)}
                        className={`btn-press rounded-full border px-3 py-1 text-xs font-medium ${
                          isActive
                            ? "border-[#1B5E4B] bg-[#1B5E4B] text-white"
                            : "border-[#E6DDD0] bg-[#FAF7F2] text-[#1E2421] hover:border-[#1B5E4B]/50 hover:bg-[#E6F2EE]/60"
                        }`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wrapping Style */}
              <div className="mt-6 border-t border-[#E6DDD0] pt-5">
                <span className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-[#56615B]">
                  Wrapping style
                </span>
                <div className="space-y-2">
                  {WRAP_STYLES.map((styleOpt) => {
                    const selected = dims.style === styleOpt.id;
                    return (
                      <button
                        key={styleOpt.id}
                        type="button"
                        onClick={() => handleStyleChange(styleOpt.id)}
                        className={`card-interactive flex w-full items-start justify-between gap-3 rounded-2xl border p-3 text-left ${
                          selected
                            ? "border-[#1B5E4B] bg-[#E6F2EE]/65"
                            : "border-[#E6DDD0] bg-white hover:border-[#D3C5B1]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#1E2421]">
                              {styleOpt.name}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                selected
                                  ? "bg-[#1B5E4B] text-white"
                                  : "bg-[#F4EEE4] text-[#56615B]"
                              }`}
                            >
                              {styleOpt.difficulty}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#56615B]">
                            {styleOpt.tagline}
                          </p>
                        </div>
                        <span
                          className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#1B5E4B] bg-[#1B5E4B] text-white"
                              : "border-[#D3C5B1]"
                          }`}
                        >
                          {selected && <Check className="h-2.5 w-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paper Roll & Seam Allowance (Collapsible) */}
              <div className="mt-5 border-t border-[#E6DDD0] pt-4">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-semibold text-[#56615B] hover:text-[#1B5E4B]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Paper roll width &amp; seam allowance
                  </span>
                  <span className="font-mono text-[11px]">
                    {fmt(dims.rollWidth)} roll · {dims.overlapPreset}
                  </span>
                </button>

                {showAdvanced && (
                  <div className="mt-3.5 space-y-3.5 rounded-2xl bg-[#FAF7F2] p-3.5">
                    <div>
                      <label
                        htmlFor="roll-width"
                        className="mb-1 block text-xs font-semibold text-[#1E2421]"
                      >
                        Your wrapping paper roll width ({dims.unit})
                      </label>
                      <input
                        id="roll-width"
                        type="number"
                        step={dims.unit === "in" ? "1" : "2"}
                        min="6"
                        max="200"
                        value={dims.rollWidth || ""}
                        onChange={(e) =>
                          handleDimInput("rollWidth", e.target.value)
                        }
                        className="w-full rounded-xl border border-[#D3C5B1] bg-white px-3 py-2 font-mono text-sm font-medium outline-none focus:border-[#1B5E4B]"
                      />
                    </div>
                    <div>
                      <span className="mb-1.5 block text-xs font-semibold text-[#1E2421]">
                        Seam overlap allowance
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(["tight", "standard", "generous"] as OverlapPreset[]).map(
                          (preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                setDims((prev) => ({
                                  ...prev,
                                  overlapPreset: preset,
                                }))
                              }
                              className={`rounded-lg py-1.5 text-xs font-semibold capitalize transition-colors ${
                                dims.overlapPreset === preset
                                  ? "bg-[#1B5E4B] text-white"
                                  : "bg-white text-[#56615B] hover:text-[#1E2421]"
                              }`}
                            >
                              {preset}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Blueprint + Step-by-Step Instructions */}
          <div className="space-y-6 lg:col-span-7">
            {/* Paper Cutting Blueprint Card */}
            <section
              aria-label="Paper cutting blueprint"
              className="rounded-3xl border border-[#E6DDD0] bg-white p-5 shadow-xs sm:p-6 animate-fade-up"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1B5E4B]">
                    Cut your paper to
                  </span>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-mono text-3xl font-bold tracking-tight text-[#1E2421] sm:text-4xl">
                      {fmt(plan.paperWidth)} × {fmt(plan.paperLength)}
                    </span>
                  </div>
                </div>

                {/* Utility Actions */}
                <div className="no-print flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyGuide}
                    className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#D3C5B1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E2421] hover:border-[#1B5E4B] hover:text-[#1B5E4B]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1B5E4B]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#D3C5B1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E2421] hover:border-[#1B5E4B] hover:text-[#1B5E4B]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowSaveForm((v) => !v);
                        setSaveMessage(null);
                      }}
                      className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#144738]"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      Save
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Optional Save Form (for signed-in users) */}
              {user && showSaveForm && (
                <form
                  onSubmit={handleSaveWrap}
                  className="no-print mt-4 flex flex-col gap-2 rounded-2xl border border-[#1B5E4B]/20 bg-[#E6F2EE]/60 p-3.5 sm:flex-row"
                >
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={saveLabel}
                    onChange={(e) => setSaveLabel(e.target.value)}
                    placeholder="Name this box (e.g., Mom's Dutch Oven)"
                    className="flex-1 rounded-xl border border-[#D3C5B1] bg-white px-3 py-2 text-sm outline-none focus:border-[#1B5E4B]"
                  />
                  <button
                    type="submit"
                    disabled={saving || !saveLabel.trim()}
                    className="btn-press inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#144738] disabled:opacity-60"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save box
                  </button>
                </form>
              )}

              {saveMessage && (
                <div
                  role="status"
                  className={`no-print mt-3 rounded-xl px-3.5 py-2 text-xs font-medium ${
                    saveMessage.type === "success"
                      ? "bg-[#E6F2EE] text-[#1B5E4B]"
                      : "bg-[#FBECE8] text-[#9A331E]"
                  }`}
                >
                  {saveMessage.text}
                </div>
              )}

              {/* Quick Stats Row */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#FAF7F2] px-3.5 py-2.5">
                  <span className="block text-[11px] font-medium text-[#56615B]">
                    Ribbon (+ bow)
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-semibold text-[#1E2421]">
                    {fmt(plan.ribbonLength)}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#FAF7F2] px-3.5 py-2.5">
                  <span className="block text-[11px] font-medium text-[#56615B]">
                    Tape strips
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-semibold text-[#1E2421]">
                    ~{plan.tapePieces} pieces
                  </span>
                </div>
                <div className="rounded-2xl bg-[#FAF7F2] px-3.5 py-2.5">
                  <span className="block text-[11px] font-medium text-[#56615B]">
                    Wrap time
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm font-semibold text-[#1E2421]">
                    <Clock className="h-3.5 w-3.5 text-[#1B5E4B]" />~
                    {plan.estimatedMinutes} min
                  </span>
                </div>
              </div>

              {/* Roll Fit Banner */}
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-relaxed ${
                  plan.rollFit.fits
                    ? "border-[#1B5E4B]/20 bg-[#E6F2EE]/55 text-[#144738]"
                    : "border-[#C84B31]/30 bg-[#FBECE8]/70 text-[#8B2E1A]"
                }`}
              >
                {plan.rollFit.fits ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E4B]" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C84B31]" />
                )}
                <span>{plan.rollFit.note}</span>
              </div>

              {/* Scaled 2D Blueprint SVG */}
              <div className="mt-4">
                <PaperBlueprintSvg plan={plan} />
              </div>
            </section>

            {/* Step-by-Step Wrapping Guide */}
            <section
              aria-label="Step-by-step wrapping instructions"
              className="rounded-3xl border border-[#E6DDD0] bg-white p-5 shadow-xs sm:p-6 animate-fade-up"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
                    Step-by-Step Instructions
                  </h2>
                  <p className="mt-0.5 text-xs text-[#56615B]">
                    {completedCount} of {plan.steps.length} steps completed
                  </p>
                </div>

                <div className="no-print inline-flex rounded-xl bg-[#F4EEE4] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("focus")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      viewMode === "focus"
                        ? "bg-white text-[#1E2421] shadow-xs"
                        : "text-[#56615B] hover:text-[#1E2421]"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Step Focus
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("all")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      viewMode === "all"
                        ? "bg-white text-[#1E2421] shadow-xs"
                        : "text-[#56615B] hover:text-[#1E2421]"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    All Steps
                  </button>
                </div>
              </div>

              {viewMode === "focus" && currentStep ? (
                <div>
                  {/* Step Selector Pills */}
                  <div className="no-print mb-5 flex items-center gap-1.5 overflow-x-auto pb-1">
                    {plan.steps.map((step, idx) => {
                      const isCurrent = idx === safeStepIndex;
                      const isDone = Boolean(completedSteps[step.id]);
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => setActiveStepIndex(idx)}
                          className={`btn-press flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-all ${
                            isCurrent
                              ? "bg-[#1B5E4B] text-white shadow-xs"
                              : isDone
                                ? "bg-[#E6F2EE] text-[#1B5E4B]"
                                : "bg-[#F4EEE4] text-[#56615B] hover:bg-[#E6DDD0]"
                          }`}
                          aria-label={`Go to step ${step.stepNumber}: ${step.title}`}
                        >
                          {isDone && !isCurrent ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            step.stepNumber
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Step Card */}
                  <div
                    key={currentStep.id}
                    className="animate-step-swap space-y-4"
                  >
                    <StepIllustrationSvg type={currentStep.illustration} />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#E6F2EE] px-2.5 py-0.5 text-xs font-semibold text-[#1B5E4B]">
                        Step {currentStep.stepNumber} of {plan.steps.length}
                      </span>
                      {currentStep.measurementCallout && (
                        <span className="rounded-full bg-[#FBECE8] px-3 py-0.5 font-mono text-xs font-semibold text-[#C84B31]">
                          {currentStep.measurementCallout}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#1E2421]">
                        {currentStep.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#38423D]">
                        {currentStep.details}
                      </p>
                    </div>

                    {/* Pro Tip */}
                    <div className="flex items-start gap-2.5 rounded-2xl border border-[#C9963B]/25 bg-[#FBF4E4]/70 px-4 py-3 text-xs leading-relaxed text-[#5E4514]">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#C9963B]" />
                      <div>
                        <span className="font-semibold">Pro tip: </span>
                        {currentStep.tip}
                      </div>
                    </div>

                    {/* Focus Mode Footer Controls */}
                    <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DDD0] pt-4">
                      <button
                        type="button"
                        onClick={() => toggleStepComplete(currentStep.id)}
                        className={`btn-press inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                          completedSteps[currentStep.id]
                            ? "border-[#1B5E4B] bg-[#E6F2EE] text-[#1B5E4B]"
                            : "border-[#D3C5B1] bg-white text-[#1E2421] hover:border-[#1B5E4B]"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {completedSteps[currentStep.id]
                          ? "Step completed"
                          : "Mark step done"}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safeStepIndex === 0}
                          onClick={() =>
                            setActiveStepIndex((i) => Math.max(0, i - 1))
                          }
                          className="btn-press inline-flex items-center gap-1 rounded-xl border border-[#D3C5B1] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E2421] hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </button>
                        {safeStepIndex < plan.steps.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCompletedSteps((prev) => ({
                                ...prev,
                                [currentStep.id]: true,
                              }));
                              setActiveStepIndex((i) =>
                                Math.min(plan.steps.length - 1, i + 1)
                              );
                            }}
                            className="btn-press inline-flex items-center gap-1 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#144738]"
                          >
                            Next step
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setCompletedSteps((prev) => ({
                                ...prev,
                                [currentStep.id]: true,
                              }))
                            }
                            className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-[#C84B31] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE3D26]"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Finish wrap!
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* All Steps Checklist View */
                <ol className="space-y-4">
                  {plan.steps.map((step) => {
                    const isDone = Boolean(completedSteps[step.id]);
                    return (
                      <li
                        key={step.id}
                        className={`rounded-2xl border p-4 transition-colors ${
                          isDone
                            ? "border-[#1B5E4B]/30 bg-[#E6F2EE]/35"
                            : "border-[#E6DDD0] bg-[#FAF7F2]/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleStepComplete(step.id)}
                            aria-label={`Toggle step ${step.stepNumber} completion`}
                            className={`no-print mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                              isDone
                                ? "border-[#1B5E4B] bg-[#1B5E4B] text-white"
                                : "border-[#D3C5B1] bg-white text-[#1E2421] hover:border-[#1B5E4B]"
                            }`}
                          >
                            {isDone ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              step.stepNumber
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3
                                className={`font-serif text-base font-semibold ${
                                  isDone
                                    ? "text-[#1B5E4B] line-through"
                                    : "text-[#1E2421]"
                                }`}
                              >
                                {step.stepNumber}. {step.title}
                              </h3>
                              {step.measurementCallout && (
                                <span className="rounded-full bg-[#FBECE8] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C84B31]">
                                  {step.measurementCallout}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#38423D]">
                              {step.details}
                            </p>
                            <p className="mt-2 text-xs text-[#5E4514]">
                              <span className="font-semibold text-[#9F7323]">
                                Tip:{" "}
                              </span>
                              {step.tip}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* Optional AI Gift Tag Helper */}
            <GiftTagAssistant isSignedIn={Boolean(user)} boxSummary={boxSummary} />
          </div>
        </div>
      </main>
    </div>
  );
}

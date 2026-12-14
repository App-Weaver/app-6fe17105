"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Copy, Check, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  isSignedIn: boolean;
  boxSummary: string;
}

export function GiftTagAssistant({ isSignedIn, boxSummary }: Props) {
  const [open, setOpen] = useState(false);
  const [occasion, setOccasion] = useState("Birthday");
  const [tone, setTone] = useState("warm");
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/gift-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          tone,
          draft,
          boxSummary,
        }),
      });
      const data = (await res.json()) as { output?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not polish your gift tag note.");
      } else if (data.output) {
        setResult(data.output);
      }
    } catch {
      setError("Network error while polishing your note. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="no-print rounded-2xl border border-[#E6DDD0] bg-white shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF4E4] text-[#C9963B]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-serif text-base font-semibold text-[#1E2421]">
              Gift Tag Note Polisher
            </h2>
            <p className="text-xs text-[#56615B]">
              Optional AI helper to polish a handwritten message for your gift tag
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-[#56615B]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#56615B]" />
        )}
      </button>

      {open && (
        <div className="border-t border-[#E6DDD0] px-5 py-4">
          {!isSignedIn ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] p-3.5 text-sm">
              <p className="text-xs text-[#56615B]">
                Sign in optionally to polish gift tag notes with AI. The entire
                wrapping guide works without an account.
              </p>
              <Link
                href="/auth/sign-in"
                className="btn-press rounded-lg bg-[#1B5E4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#144738]"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleGenerate} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tag-occasion"
                    className="mb-1 block text-xs font-semibold text-[#1E2421]"
                  >
                    Occasion
                  </label>
                  <input
                    id="tag-occasion"
                    type="text"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="Birthday, Wedding, Holiday..."
                    className="w-full rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 px-3 py-2 text-sm outline-none focus:border-[#1B5E4B] focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tag-tone"
                    className="mb-1 block text-xs font-semibold text-[#1E2421]"
                  >
                    Tone
                  </label>
                  <select
                    id="tag-tone"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 px-3 py-2 text-sm outline-none focus:border-[#1B5E4B] focus:bg-white"
                  >
                    <option value="warm">Warm &amp; heartfelt</option>
                    <option value="playful">Playful &amp; witty</option>
                    <option value="classic">Classic &amp; concise</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="tag-draft"
                  className="mb-1 block text-xs font-semibold text-[#1E2421]"
                >
                  Quick draft or who it&apos;s for
                </label>
                <textarea
                  id="tag-draft"
                  rows={2}
                  required
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="For Maya — hope you love this cozy sweater for your trip to Vermont!"
                  className="w-full rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 px-3 py-2 text-sm outline-none focus:border-[#1B5E4B] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !draft.trim()}
                className="btn-press inline-flex items-center gap-2 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#144738] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Polish gift tag note
              </button>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#C84B31]/30 bg-[#FBECE8] px-3.5 py-2.5 text-xs text-[#9A331E]"
                >
                  {error}
                </div>
              )}

              {result && (
                <div className="rounded-xl border border-[#1B5E4B]/20 bg-[#E6F2EE]/60 p-3.5">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1B5E4B]">
                      Ready for your gift tag
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#1B5E4B] hover:bg-white/70"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#1E2421]">
                    {result}
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </section>
  );
}

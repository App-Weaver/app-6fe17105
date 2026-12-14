"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";

const CLIENT_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "";
const CHECK_INTERVAL_MS = 60_000;

export function UpdateNotice() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !CLIENT_VERSION) {
      return;
    }

    let cancelled = false;

    const checkVersion = async () => {
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (
          !cancelled &&
          data.version &&
          data.version !== CLIENT_VERSION
        ) {
          setUpdateAvailable(true);
        }
      } catch {
        // Stay silent when version check fails
      }
    };

    const interval = window.setInterval(checkVersion, CHECK_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkVersion();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  if (!updateAvailable || dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border border-[#1B5E4B]/25 bg-white px-4 py-2.5 text-sm text-[#1E2421] shadow-lg animate-fade-up"
    >
      <span className="font-medium">A new version is available.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#144738]"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Refresh
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss update notice"
        className="rounded-md p-1 text-[#56615B] hover:bg-[#F4EEE4] hover:text-[#1E2421]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

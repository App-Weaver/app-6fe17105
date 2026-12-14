"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Mail, Lock, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface Props {
  authConfigured: boolean;
  initialMode?: "signin" | "signup";
}

export function AuthForm({ authConfigured, initialMode = "signin" }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        const res = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim() || email.split("@")[0],
        });
        if (res.error) {
          setError(res.error.message || "Could not create account.");
          setLoading(false);
          return;
        }
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Invalid email or password.");
          setLoading(false);
          return;
        }
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Authentication request failed. Please try again.");
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const callbackURL = `${window.location.origin}/`;
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (res?.error) {
        setError(res.error.message || "Could not start Google sign-in.");
        setGoogleLoading(false);
      }
    } catch {
      setError("Could not start Google sign-in. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md animate-fade-up">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#56615B] transition-colors hover:text-[#1B5E4B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to wrapping guide
      </Link>

      <div className="rounded-3xl border border-[#E6DDD0] bg-white p-7 shadow-sm sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center rounded-full bg-[#E6F2EE] px-2.5 py-0.5 text-xs font-semibold text-[#1B5E4B]">
            Optional account
          </span>
          <h1 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-[#1E2421]">
            {mode === "signin"
              ? "Sign in to WrapCraft"
              : "Create your WrapCraft account"}
          </h1>
          <p className="mt-1.5 text-sm text-[#56615B]">
            No login is required to wrap a box. Sign in only if you want to save
            box sizes or polish gift tag notes.
          </p>
        </div>

        {!authConfigured && (
          <div className="mb-5 rounded-xl border border-[#C9963B]/40 bg-[#FBF4E4] p-3.5 text-xs leading-relaxed text-[#6E4F12]">
            Authentication environment variables (NEON_AUTH_BASE_URL and
            NEON_AUTH_COOKIE_SECRET) are not configured yet. You can still use
            the full wrapping calculator and step-by-step guide without signing
            in.
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-[#F4EEE4] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === "signin"
                ? "bg-white text-[#1E2421] shadow-xs"
                : "text-[#56615B] hover:text-[#1E2421]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === "signup"
                ? "bg-white text-[#1E2421] shadow-xs"
                : "text-[#56615B] hover:text-[#1E2421]"
            }`}
          >
            Create account
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={!authConfigured || googleLoading || loading}
          className="btn-press flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#D3C5B1] bg-white px-4 py-2.5 text-sm font-semibold text-[#1E2421] hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
          )}
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#56615B]">
          <div className="h-px flex-1 bg-[#E6DDD0]" />
          <span>or with email</span>
          <div className="h-px flex-1 bg-[#E6DDD0]" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1 block text-xs font-semibold text-[#1E2421]"
              >
                Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#56615B]" />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex"
                  className="w-full rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 py-2.5 pr-3 pl-9 text-sm text-[#1E2421] outline-none transition-colors focus:border-[#1B5E4B] focus:bg-white"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1 block text-xs font-semibold text-[#1E2421]"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#56615B]" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 py-2.5 pr-3 pl-9 text-sm text-[#1E2421] outline-none transition-colors focus:border-[#1B5E4B] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1 block text-xs font-semibold text-[#1E2421]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#56615B]" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-[#D3C5B1] bg-[#FAF7F2]/60 py-2.5 pr-3 pl-9 text-sm text-[#1E2421] outline-none transition-colors focus:border-[#1B5E4B] focus:bg-white"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#C84B31]/30 bg-[#FBECE8] px-3.5 py-2.5 text-xs font-medium text-[#9A331E]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!authConfigured || loading || googleLoading}
            className="btn-press flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#144738] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}

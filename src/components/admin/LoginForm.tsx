"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Please enter your Admin ID and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials. Please try again.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      {/* Ambient Liquid Glass diffused backdrop orbs */}
      <div
        className="ql-orb -left-24 -top-20 h-[360px] w-[360px] bg-[#C8DFCC]"
        aria-hidden="true"
      />
      <div
        className="ql-orb -right-24 top-12 h-[320px] w-[320px] bg-[#DCD2F2]"
        style={{ animationDelay: "-5s" }}
        aria-hidden="true"
      />
      <div
        className="ql-orb -bottom-24 left-1/4 h-[300px] w-[300px] bg-[#F5E8B8]"
        style={{ animationDelay: "-10s" }}
        aria-hidden="true"
      />
      <div
        className="ql-orb bottom-10 right-1/4 h-[260px] w-[260px] bg-[#CBE0F2]"
        style={{ animationDelay: "-3s" }}
        aria-hidden="true"
      />

      {/* Subtle architectural ring highlights */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 opacity-50"
        aria-hidden="true"
      />

      {/* Centered Liquid Glass Login Card */}
      <div className="ql-glass-strong ql-animate-modal relative z-10 w-full max-w-[448px] rounded-[28px] p-7 sm:p-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#E6EFE7]/90 ring-1 ring-white">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#191C19] text-white shadow-[0_12px_26px_rgba(25,28,25,0.24)] transition-transform duration-300 hover:scale-105">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2 L13.8 9.2 21 11 13.8 12.8 12 20 10.2 12.8 3 11 10.2 9.2 Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#C8DEC9] bg-[#E6EFE7]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#3F6347]">
            Quick Lense
          </span>

          <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-[#191C19]">
            Admin Sign In
          </h1>
          <p className="mt-1.5 max-w-[300px] text-[13px] leading-relaxed text-[#191C19]/58">
            Access your storefront catalog, orders, delivery partners, and analytics.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#F2C7C7] bg-[#FCE6E6]/95 px-4 py-3 text-xs font-medium text-[#8E2A2A] shadow-sm"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-username"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-[#191C19]/75"
            >
              Admin ID or Email
            </label>
            <div className="group relative">
              <User
                size={16}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#191C19]/35 transition-colors group-focus-within:text-[#5F7F66]"
              />
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter Admin ID"
                className="ql-input h-12 w-full rounded-2xl pl-11 pr-4 text-sm text-[#191C19] placeholder:text-[#191C19]/35"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-[#191C19]/75"
            >
              Password
            </label>
            <div className="group relative">
              <Lock
                size={16}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#191C19]/35 transition-colors group-focus-within:text-[#5F7F66]"
              />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="ql-input h-12 w-full rounded-2xl pl-11 pr-12 text-sm text-[#191C19] placeholder:text-[#191C19]/35"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#191C19]/45 transition-all hover:scale-105 hover:bg-black/[0.05] hover:text-[#191C19]"
              >
                {showPassword ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#191C19] text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(25,28,25,0.45)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#2A332B] hover:shadow-[0_18px_34px_-10px_rgba(63,99,71,0.42)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-4 text-[11px] text-[#191C19]/52">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-[#5F7F66]" />
            Protected by HttpOnly session
          </span>
          <Link
            href="/"
            className="font-semibold text-[#4C6E54] transition-colors hover:text-[#191C19]"
          >
            ← Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
}

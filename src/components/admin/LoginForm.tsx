"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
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
import {
  DEMO_AUTH_MODE,
  DEMO_CREDENTIALS,
  setDemoSessionClient,
} from "@/lib/admin/demoMode";

function QuickLenseLogoSvg({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2 L13.8 9.2 21 11 13.8 12.8 12 20 10.2 12.8 3 11 10.2 9.2 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showTransitionOverlay, setShowTransitionOverlay] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cardContentRef = useRef<HTMLDivElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const overlayBgRef = useRef<HTMLDivElement>(null);
  const overlayLogoRef = useRef<HTMLDivElement>(null);
  const overlayHaloRef = useRef<HTMLDivElement>(null);
  const overlayRingRef = useRef<HTMLDivElement>(null);
  const overlayLabelRef = useRef<HTMLParagraphElement>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  const triggerShake = () => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { x: 0 },
      {
        keyframes: [
          { x: -10, duration: 0.06 },
          { x: 10, duration: 0.06 },
          { x: -7, duration: 0.06 },
          { x: 7, duration: 0.06 },
          { x: -3, duration: 0.05 },
          { x: 3, duration: 0.05 },
          { x: 0, duration: 0.06 },
        ],
        ease: "power2.out",
      }
    );
  };

  const runSuccessTransition = () => {
    setShowTransitionOverlay(true);

    // Wait one frame for overlay refs to mount cleanly
    requestAnimationFrame(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDemoSessionClient();
          router.replace("/admin");
          router.refresh();
        },
      });
      timelineRef.current = tl;

      // PHASE 1: Brighten card & prepare transition (0.0s -> 0.42s)
      tl.to(
        cardRef.current,
        {
          scale: 1.02,
          filter: "brightness(1.06)",
          boxShadow:
            "0 28px 80px -12px rgba(95, 127, 102, 0.28), 0 0 0 1px rgba(255,255,255,1), inset 0 1px 0 rgba(255,255,255,1)",
          duration: 0.36,
          ease: "power2.out",
        },
        0
      );

      // Reveal centered logo overlay smoothly over the brightening card
      tl.fromTo(
        overlayBgRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.48, ease: "power2.inOut" },
        0.28
      );
      tl.fromTo(
        overlayLogoRef.current,
        { opacity: 0, scale: 0.72 },
        { opacity: 1, scale: 1.12, duration: 0.44, ease: "power3.out" },
        0.26
      );
      tl.fromTo(
        overlayHaloRef.current,
        { opacity: 0, scale: 0.45 },
        { opacity: 0.95, scale: 1.25, duration: 0.65, ease: "power2.out" },
        0.28
      );
      tl.fromTo(
        overlayRingRef.current,
        { opacity: 0, scale: 0.75 },
        { opacity: 0.65, scale: 1.45, duration: 0.72, ease: "power2.out" },
        0.32
      );
      tl.fromTo(
        overlayLabelRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.38, ease: "power2.out" },
        0.44
      );

      // PHASE 2: Collapse surrounding page & login card into the centered logo
      tl.to(
        cardContentRef.current,
        {
          opacity: 0,
          scale: 0.9,
          filter: "blur(8px)",
          duration: 0.42,
          ease: "power3.in",
        },
        0.26
      );
      tl.to(
        cardRef.current,
        {
          opacity: 0,
          scale: 0.84,
          filter: "blur(14px)",
          duration: 0.48,
          ease: "power3.in",
        },
        0.32
      );
      tl.to(
        backdropRef.current,
        {
          opacity: 0,
          scale: 0.88,
          filter: "blur(10px)",
          duration: 0.52,
          ease: "power2.inOut",
        },
        0.3
      );

      // Subtle focal-point hold, then cinematic zoom through the logo into warm off-white
      tl.to(
        overlayLabelRef.current,
        {
          opacity: 0,
          y: -6,
          duration: 0.24,
          ease: "power2.in",
        },
        0.92
      );
      tl.to(
        overlayRingRef.current,
        {
          opacity: 0,
          scale: 2.6,
          duration: 0.5,
          ease: "power3.in",
        },
        0.92
      );
      tl.to(
        overlayHaloRef.current,
        {
          opacity: 0,
          scale: 3.2,
          duration: 0.56,
          ease: "power3.in",
        },
        0.92
      );
      tl.to(
        overlayLogoRef.current,
        {
          scale: 18,
          opacity: 0,
          filter: "blur(6px)",
          duration: 0.58,
          ease: "power3.in",
        },
        0.94
      );
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || showTransitionOverlay) return;
    setError("");

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Please enter both your Admin ID and password.");
      triggerShake();
      return;
    }

    setSubmitting(true);

    // TEMPORARY FRONTEND DEMO LOGIN MODE (does not call /api/admin/auth/login)
    if (DEMO_AUTH_MODE) {
      await new Promise((resolve) => setTimeout(resolve, 260));

      const validUser =
        trimmedUser.toLowerCase() === DEMO_CREDENTIALS.username.toLowerCase();
      const validPass = password === DEMO_CREDENTIALS.password;

      if (!validUser || !validPass) {
        setSubmitting(false);
        setPassword("");
        setError("Invalid Admin ID or password. Please try again.");
        triggerShake();
        passwordInputRef.current?.focus();
        return;
      }

      runSuccessTransition();
      return;
    }

    // Production server-side authentication path (preserved for restoration when DEMO_AUTH_MODE = false)
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSubmitting(false);
        setPassword("");
        setError(data.error || "Invalid credentials. Please try again.");
        triggerShake();
        passwordInputRef.current?.focus();
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setSubmitting(false);
      setError("Unable to reach the server. Please try again.");
      triggerShake();
    }
  };

  return (
    <div
      ref={pageRef}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-6"
    >
      {/* Ambient Liquid Glass diffused backdrop */}
      <div
        ref={backdropRef}
        className="ql-gpu pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div className="ql-orb -left-24 -top-20 h-[360px] w-[360px] bg-[#C8DFCC]" />
        <div
          className="ql-orb -right-24 top-12 h-[320px] w-[320px] bg-[#DCD2F2]"
          style={{ animationDelay: "-5s" }}
        />
        <div
          className="ql-orb -bottom-24 left-1/4 h-[300px] w-[300px] bg-[#F5E8B8]"
          style={{ animationDelay: "-10s" }}
        />
        <div
          className="ql-orb bottom-10 right-1/4 h-[260px] w-[260px] bg-[#CBE0F2]"
          style={{ animationDelay: "-3s" }}
        />
        <div className="absolute left-1/2 top-1/2 h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 opacity-50" />
      </div>

      {/* Centered Liquid Glass Login Card */}
      <div
        ref={cardRef}
        className="ql-glass-strong ql-animate-modal ql-gpu relative z-10 w-full max-w-[448px] rounded-[28px] p-7 sm:p-10"
      >
        <div ref={cardContentRef} className="ql-gpu">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#E6EFE7]/90 ring-1 ring-white">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#191C19] text-white shadow-[0_12px_26px_rgba(25,28,25,0.24)] transition-transform duration-300 hover:scale-105">
                <QuickLenseLogoSvg size={19} />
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
                  disabled={submitting || showTransitionOverlay}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter Admin ID"
                  className="ql-input h-12 w-full rounded-2xl pl-11 pr-4 text-sm text-[#191C19] placeholder:text-[#191C19]/35 disabled:opacity-70"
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
                  ref={passwordInputRef}
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  disabled={submitting || showTransitionOverlay}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="ql-input h-12 w-full rounded-2xl pl-11 pr-12 text-sm text-[#191C19] placeholder:text-[#191C19]/35 disabled:opacity-70"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#191C19]/45 transition-all hover:scale-105 hover:bg-black/[0.05] hover:text-[#191C19]"
                >
                  {showPassword ? (
                    <EyeOff size={16} strokeWidth={1.8} />
                  ) : (
                    <Eye size={16} strokeWidth={1.8} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || showTransitionOverlay}
              className="group mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#191C19] text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(25,28,25,0.45)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#2A332B] hover:shadow-[0_18px_34px_-10px_rgba(63,99,71,0.42)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80"
            >
              {submitting || showTransitionOverlay ? (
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
              {DEMO_AUTH_MODE ? "Frontend demo mode active" : "Protected by HttpOnly session"}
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

      {/* Cinematic Full-Screen Centered Logo Zoom Overlay */}
      {showTransitionOverlay && (
        <div
          className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          {/* Seamless warm off-white backdrop preventing any flash */}
          <div
            ref={overlayBgRef}
            className="ql-gpu absolute inset-0 bg-[#F6F5F1] opacity-0"
          />

          {/* Soft luminous sage halo */}
          <div
            ref={overlayHaloRef}
            className="ql-logo-halo ql-gpu absolute h-72 w-72 rounded-full opacity-0"
          />

          {/* Delicate glass pulse ring */}
          <div
            ref={overlayRingRef}
            className="ql-gpu absolute h-32 w-32 rounded-full border border-[#7D9B84]/35 opacity-0"
          />

          {/* Centered Quick Lense logo focal point */}
          <div
            ref={overlayLogoRef}
            className="ql-gpu relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-[#191C19] text-white opacity-0 shadow-[0_20px_50px_rgba(25,28,25,0.28)]"
          >
            <QuickLenseLogoSvg size={32} />
          </div>

          <p
            ref={overlayLabelRef}
            className="ql-gpu absolute top-[calc(50%+64px)] z-10 text-xs font-semibold uppercase tracking-[0.28em] text-[#4C6E54] opacity-0"
          >
            Quick Lense
          </p>
        </div>
      )}
    </div>
  );
}

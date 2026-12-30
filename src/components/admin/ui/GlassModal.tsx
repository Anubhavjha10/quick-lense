"use client";

import { useEffect, type ReactNode } from "react";
import { X, AlertTriangle } from "lucide-react";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: ReactNode;
  footer?: ReactNode;
}

const SIZE_MAP = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  size = "md",
  children,
  footer,
}: GlassModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#151815]/30 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={`ql-glass-strong ql-animate-modal relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-[24px] ${SIZE_MAP[size]}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191C19]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#191C19]/55">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-[#191C19]/70 transition-all hover:scale-105 hover:bg-black/[0.08] hover:text-[#191C19]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ql-scroll flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-black/[0.06] bg-white/40 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  danger?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  loading = false,
  danger = true,
}: ConfirmDialogProps) {
  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-full bg-black/[0.05] px-5 py-2.5 text-xs font-semibold text-[#191C19]/80 transition-colors hover:bg-black/[0.09] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 ${
              danger
                ? "bg-[#B93A3A] hover:bg-[#9E2E2E]"
                : "bg-[#191C19] hover:bg-[#2C312C]"
            }`}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
            danger
              ? "bg-[#FCE5E5] text-[#A62D2D]"
              : "bg-[#E6EFE7] text-[#4C6E54]"
          }`}
        >
          <AlertTriangle size={18} />
        </span>
        <p className="pt-1 text-sm leading-relaxed text-[#191C19]/75">
          {description}
        </p>
      </div>
    </GlassModal>
  );
}

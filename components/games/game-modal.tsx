"use client";

import { Info, X } from "lucide-react";
import React from "react";

interface GameModalProps {
  open: boolean;
  onClose: () => void;
  /** reminder = BetPulse brand colours · info = 999r-style dark table shell */
  variant: "reminder" | "info";
  title?: string;
  children: React.ReactNode;
}

/**
 * Renders as `absolute inset-0` so it must be placed inside a positioned
 * ancestor (the scaled <main> on mobile, or a relative <main> on desktop).
 * Both layouts in GamesWrapper satisfy this requirement.
 */
export function GameModal({ open, onClose, variant, title, children }: GameModalProps) {
  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-[100] flex items-center justify-center p-3"
      style={{ background: "rgba(2,6,15,0.82)", backdropFilter: "blur(8px)" }}
    >
      {variant === "reminder" ? (
        /* ── Glass reminder card with glowing ring ── */
        <div className="relative w-full max-w-[580px] rounded-[32px] border border-bp-accent/30 bg-bp-mid/90 p-6 shadow-[0_0_0_6px_rgba(43,140,255,0.06),0_0_60px_rgba(43,140,255,0.28),0_24px_64px_rgba(0,0,0,0.75)] backdrop-blur-xl">
          <div className="mx-auto -mt-12 mb-4 grid h-14 w-14 place-items-center rounded-full border border-bp-accent/50 bg-bp-accent text-white shadow-[0_0_28px_rgba(43,140,255,0.6)]">
            <Info className="h-6 w-6" />
          </div>
          {title && (
            <h3 className="mb-3 text-center text-[20px] font-black tracking-tight text-white">
              {title}
            </h3>
          )}
          {children}
        </div>
      ) : (
        /* ── Floating panel: title left, close pill right ── */
        <div className="flex max-h-full w-full max-w-[660px] flex-col overflow-hidden rounded-[32px] border border-white/[0.1] bg-bp-mid/95 shadow-[0_0_48px_rgba(43,140,255,0.18),0_24px_64px_rgba(0,0,0,0.88)] backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="h-6 w-1.5 shrink-0 rounded-full bg-bp-accent shadow-[0_0_12px_rgba(43,140,255,0.8)]" />
              {title && (
                <h3 className="truncate text-[18px] font-black tracking-tight text-white">{title}</h3>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.05] text-white/60 transition-all hover:bg-white/[0.1] hover:text-white active:scale-95"
            >
              <X className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div className="overflow-y-auto" style={{ maxHeight: "80vh" }}>
            {children}
          </div>

          <div className="p-4 pt-3">
            <button
              onClick={onClose}
              className="h-12 w-full rounded-full bg-bp-accent text-sm font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(43,140,255,0.5)] transition-all hover:opacity-90 active:scale-[0.98]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

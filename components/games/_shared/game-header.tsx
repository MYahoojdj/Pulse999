"use client";

import { ArrowDownToLine, ChevronLeft, MoreVertical, Wallet } from "lucide-react";
import React from "react";

function fmtPKR(n: number) {
  return n.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Floating glass pill header shared by both game wrappers.
 * Pure presentation: every action is handled by the wrapper.
 */
export function GameHeaderBar({
  name,
  subtitle,
  balance,
  locked,
  moreOpen,
  onBack,
  onDeposit,
  onToggleMore,
  headerRef,
}: {
  name: string;
  subtitle: string;
  balance: number;
  locked: boolean;
  moreOpen: boolean;
  onBack: () => void;
  onDeposit: () => void;
  onToggleMore: () => void;
  headerRef?: React.Ref<HTMLElement>;
}) {
  return (
    <header
      ref={headerRef}
      className="relative z-[70] flex-shrink-0 px-3 pb-2 sm:px-4 lg:px-6"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-2 rounded-full border border-white/[0.1] bg-[linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0.03))] p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
        {/* Left: back circle + title + payout chip */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            onClick={onBack}
            disabled={locked}
            aria-label="Back"
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.07] transition-all disabled:cursor-not-allowed disabled:opacity-40 ${locked ? "" : "text-white/85 hover:bg-white/[0.12] hover:text-white active:scale-95"}`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <div className="truncate text-[15px] font-black leading-tight tracking-tight text-bp-text sm:text-[17px]">
              {name}
            </div>
            <div className="mt-0.5 hidden w-fit max-w-full truncate whitespace-nowrap rounded-full border border-bp-accent/25 bg-bp-accent/[0.12] px-2 py-[1px] text-[9px] font-bold uppercase tracking-[1.2px] text-bp-accent min-[380px]:block">
              {subtitle}
            </div>
          </div>
        </div>

        {/* Right: balance pill, deposit pill, more */}
        <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="flex h-10 items-center gap-2 rounded-full border border-white/[0.08] bg-black/30 pl-2.5 pr-3.5">
            <Wallet className="h-4 w-4 text-bp-accent" />
            <div className="font-bp-mono text-[13px] font-bold leading-none text-bp-text sm:text-[14px]">
              <span className="mr-1 hidden text-[9px] font-semibold text-white/40 min-[420px]:inline">PKR</span>
              {fmtPKR(balance)}
            </div>
          </div>

          <button
            onClick={onDeposit}
            disabled={locked}
            aria-label="Deposit"
            className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#4aa3ff] to-[#0b63d6] px-3 text-[12px] font-black uppercase tracking-wide text-[#ffffff] shadow-[0_6px_20px_rgba(43,140,255,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
          >
            <ArrowDownToLine className="h-4 w-4" />
            <span className="hidden sm:inline">Deposit</span>
          </button>

          <button
            onClick={onToggleMore}
            disabled={locked}
            aria-label="More"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${moreOpen
              ? "border-white/25 bg-white/15 text-white"
              : "border-white/[0.1] bg-white/[0.06] text-white/65 hover:text-white"
              }`}
          >
            <MoreVertical className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
}

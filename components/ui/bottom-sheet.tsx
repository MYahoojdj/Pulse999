"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-[#02060f]/75 backdrop-blur-md transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          "fixed inset-x-3 bottom-3 z-50 mx-auto w-auto max-w-[580px] overflow-hidden",
          "rounded-[32px] border border-white/[0.08] bg-bp-mid/95 backdrop-blur-2xl",
          "shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_48px_rgba(43,140,255,0.12)]",
          "transition-all duration-300 ease-out",
          open ? "translate-y-0 opacity-100" : "translate-y-[110%] opacity-0 pointer-events-none"
        )}
      >
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-bp-accent/20 blur-3xl" />
        {/* Header */}
        <div className="relative flex items-center justify-between gap-3 px-5 pb-3 pt-5">
          <div className="flex items-center gap-2.5">
            <span className="h-6 w-1.5 rounded-full bg-bp-accent shadow-[0_0_12px_rgba(43,140,255,0.8)]" />
            <h2 className="font-bp-ui text-[20px] font-black tracking-tight text-bp-text">{title}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.05] text-white/60 transition-all hover:bg-white/[0.1] hover:text-white active:scale-95"
          >
            <X size={18} />
          </button>
        </div>
        <div className="relative overflow-y-auto" style={{ maxHeight: "78vh" }}>
          {children}
        </div>
      </div>
    </>
  );
}

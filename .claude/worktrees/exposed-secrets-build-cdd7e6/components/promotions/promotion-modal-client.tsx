"use client";

import { useEffect, useState } from "react";
import type { PromotionData } from "./promotion-cards";
import { PromotionModalCard } from "./promotion-cards";
import { usePromoCta } from "@/lib/use-promo-cta";

function shouldShow(promo: PromotionData): boolean {
  const freq = promo.show_frequency ?? "always";

  if (freq === "always") return true;

  if (freq === "once") {
    const key = `promo_seen_${promo.id}`;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
    return true;
  }

  if (freq === "daily") {
    const key = `promo_daily_${promo.id}`;
    const today = new Date().toDateString();
    if (localStorage.getItem(key) === today) return false;
    localStorage.setItem(key, today);
    return true;
  }

  return true;
}

export function LobbyPromotionModals({ modals }: { modals: PromotionData[] }) {
  const resolve = usePromoCta();
  const [visible, setVisible] = useState<PromotionData | null>(null);

  useEffect(() => {
    const eligible = modals.find(shouldShow);
    if (eligible) setVisible(eligible);
  }, [modals]);

  if (!visible) return null;

  const ctaClick = resolve(visible.cta_action);

  return (
    <div className="fixed inset-0 !-mt-4 z-50 flex items-center justify-center bg-[#02060f]/80 p-5 backdrop-blur-md">
      <div className="relative w-full max-w-[420px]">
        <div className="pointer-events-none absolute -inset-4 rounded-[44px] bg-bp-accent/20 blur-3xl" />
        <div className="relative">
          <PromotionModalCard promo={visible} onCtaClick={ctaClick} />
        </div>
        <button
          onClick={() => setVisible(null)}
          className="relative mx-auto mt-4 flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] px-8 text-sm font-bold text-white/75 backdrop-blur-md transition-all hover:bg-white/[0.14] hover:text-white active:scale-95"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

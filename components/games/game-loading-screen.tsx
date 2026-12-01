"use client";

import { useEffect, useState } from "react";

// ─── Per-game config ──────────────────────────────────────────────────────────

// Every game has its own dedicated loader art. The five newest games used to
// borrow another game's image (Plinko showed the Aviator plane, Keno and Limbo
// showed dice, Dragon Tower showed Mines) — that's resolved. All art is 941×1672
// portrait WebP, ~40–155 KB; see scripts/optimize-loading-art.mjs.
const GAME_CONFIG: Record<string, {
  bgImage: string;          // portrait WebP from /brand/loading/
  accent: string;           // progress bar + glow colour
  name: string;
  tagline: string;
}> = {
  "dice-3d": {
    bgImage: "/brand/loading/dice-roll.webp",
    accent:  "#2b8cff",
    name:    "Dice 3D",
    tagline: "Predict the roll. Win up to 9,900×.",
  },
  "skyrise": {
    bgImage: "/brand/loading/sky-rise.webp",
    accent:  "#e0302a",
    name:    "Aviator",
    tagline: "Cash out before it crashes.",
  },
  "coinflip": {
    bgImage: "/brand/loading/coin-flip.webp",
    accent:  "#2b8cff",
    name:    "Coin Flip",
    tagline: "Heads or tails — pure chance.",
  },
  "hi-lo": {
    bgImage: "/brand/loading/cards.webp",
    accent:  "#2dd4bf",
    name:    "Hi-Lo",
    tagline: "Higher or lower — read the deck.",
  },
  "mines": {
    bgImage: "/brand/loading/mines.webp",
    accent:  "#5eead4",
    name:    "Mines",
    tagline: "One wrong step ends it all.",
  },
  "limbo": {
    bgImage: "/brand/loading/limbo.webp",
    accent:  "#22d3ee",
    name:    "Limbo",
    tagline: "Set a target. Let it fly.",
  },
  "dragon-tower": {
    bgImage: "/brand/loading/dragon-tower.webp",
    accent:  "#16aff9",
    name:    "Dragon Tower",
    tagline: "Climb high. Dodge the dragons.",
  },
  "andar-bahar": {
    bgImage: "/brand/loading/andar-bahar.webp",
    accent:  "#10b981",
    name:    "Andar Bahar",
    tagline: "Pick a side. Andar or Bahar.",
  },
  "plinko": {
    bgImage: "/brand/loading/plinko.webp",
    accent:  "#a78bfa",
    name:    "Plinko",
    tagline: "Drop the ball. Ride the multiplier.",
  },
  "keno": {
    bgImage: "/brand/loading/keno.webp",
    // Art glow samples at #b279f4 (violet), so the old indigo #6366f1 clashed with
    // the title/progress drawn over it. violet-500 is the closest palette match.
    accent:  "#8b5cf6",
    name:    "Keno",
    tagline: "Pick your numbers. Match the draw.",
  },
  "dragon-tiger": {
    bgImage: "/brand/loading/dragon-tiger.webp",
    accent:  "#0a5df5",
    name:    "Dragon vs Tiger",
    tagline: "One card each. Higher wins.",
  },
  "teen-patti": {
    bgImage: "/brand/loading/teen-patti.webp",
    accent:  "#2c6ed4",
    name:    "Teen Patti",
    tagline: "Two hands. Best three cards win.",
  },
  "lucky-seven": {
    bgImage: "/brand/loading/lucky-seven.webp",
    accent:  "#f43f5e",
    name:    "Lucky Seven",
    tagline: "Two dice. Under, over or seven.",
  },
  "lucky-wheel": {
    bgImage: "/brand/loading/lucky-wheel.webp",
    accent:  "#38bdf8",
    name:    "Lucky Wheel",
    tagline: "Red, black or green. Spin it.",
  },
};

// ─── Progress ring ────────────────────────────────────────────────────────────

function ProgressRing({ progress, accent }: { progress: number; accent: string }) {
  const R = 38;
  const C = 2 * Math.PI * R;
  const p = Math.max(0, Math.min(100, progress));
  return (
    <div className="relative flex h-[92px] w-[92px] items-center justify-center rounded-full border border-white/[0.12] bg-[#050b1a]/80 shadow-[0_14px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
      <svg viewBox="0 0 92 92" className="absolute inset-0 -rotate-90">
        <circle cx="46" cy="46" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
        <circle
          cx="46"
          cy="46"
          r={R}
          fill="none"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - p / 100)}
          style={{ transition: "stroke-dashoffset 300ms ease-out", filter: `drop-shadow(0 0 6px ${accent})` }}
        />
      </svg>
      <svg viewBox="0 0 24 24" className="relative ml-1 h-7 w-7 text-white" fill="currentColor">
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
      </svg>
    </div>
  );
}

// ─── GameLoadingScreen ────────────────────────────────────────────────────────
// Drop this anywhere above the Three.js game component.
// Pass `progress` 0–100 from useGameLoader(); screen fades out at 100.

export function GameLoadingScreen({
  gameId,
  progress = 0,
}: {
  gameId: string;
  progress?: number;
}) {
  const [visible, setVisible] = useState(true);
  const cfg = GAME_CONFIG[gameId] ?? GAME_CONFIG["dice-3d"];

  // Fade out 200ms after reaching 100%
  useEffect(() => {
    if (progress >= 100) {
      const t = setTimeout(() => setVisible(false), 200);
      return () => clearTimeout(t);
    }
  }, [progress]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-bp-bg"
      style={{
        opacity: progress >= 100 ? 0 : 1,
        transition: "opacity 350ms ease-out",
        pointerEvents: progress >= 100 ? "none" : "auto",
      }}
    >
      {/* Soft blurred backdrop from the cover art */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cfg.bgImage}
        alt=""
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-3xl"
        draggable={false}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${cfg.accent}33, transparent 70%), linear-gradient(180deg, rgba(5,11,26,0.7) 0%, rgba(5,11,26,0.95) 100%)`,
        }}
      />

      <span
        className="absolute top-0 pt-12 font-bp-mono text-[11px] font-bold uppercase tracking-[0.35em] text-white/40"
      >
        Pulse999
      </span>

      {/* Poster */}
      <div className="relative">
        <div
          className="relative aspect-[941/1672] h-[min(52dvh,440px)] overflow-hidden rounded-[36px] border border-white/[0.14]"
          style={{ boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 60px ${cfg.accent}40` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cfg.bgImage} alt="" className="h-full w-full object-cover" draggable={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050b1a]/70 via-transparent to-transparent" />
        </div>
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
          <ProgressRing progress={progress} accent={cfg.accent} />
        </div>
      </div>

      {/* Title below */}
      <div className="relative mt-[72px] text-center">
        <p className="text-[26px] font-black leading-none tracking-tight text-white">{cfg.name}</p>
        <p className="mt-2 text-[12px] tracking-wide text-white/50">{cfg.tagline}</p>
        <span className="mt-3 inline-block rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-1 font-bp-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
          {progress < 100 ? `${progress}%` : "Ready"} · Provably Fair
        </span>
      </div>
    </div>
  );
}

// ─── useGameLoader ────────────────────────────────────────────────────────────
// Simulates fast load to 85%, stalls until `ready` fires, then completes.
// Wire `ready` to your Three.js scene's onLoad/onReady callback.

export function useGameLoader(ready: boolean = false): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let current = 0;
    let raf: ReturnType<typeof setTimeout>;

    const tick = () => {
      const ceiling = ready ? 100 : 85;
      // Speed curve: fast early, slow near the ceiling
      const speed =
        current < 30 ? 5 :
        current < 60 ? 3 :
        current < 80 ? 1.5 :
        current < 85 ? 0.8 :
        ready ? 2 : 0;       // stall here until ready

      if (speed > 0) {
        current = Math.min(current + speed, ceiling);
        setProgress(Math.round(current));
      }

      if (current < ceiling) {
        raf = setTimeout(tick, 50);
      }
    };

    raf = setTimeout(tick, 80);
    return () => clearTimeout(raf);
  }, [ready]);

  return progress;
}

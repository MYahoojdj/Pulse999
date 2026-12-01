"use client";

import { useMemo } from "react";

// Shared look for the round monitor: deep indigo field, violet glow, and the
// warm gold accent used by the signal screen.

export const ACCENT_GRADIENT = "linear-gradient(135deg, #ffd768 0%, #ffb84d 100%)";
export const MINT = "#ffd768";

const RAIN_COLUMNS = 18;
const DIGITS_PER_COLUMN = 60;

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Falling 0/1 columns. Seeded rather than Math.random() because this renders on
 * the server too — random digits would differ between the server HTML and the
 * first client render and trip a hydration mismatch.
 */
export function BinaryRain() {
  const columns = useMemo(
    () =>
      Array.from({ length: RAIN_COLUMNS }, (_, i) => {
        const rnd = mulberry32(i * 9176 + 17);
        const digits = Array.from({ length: DIGITS_PER_COLUMN }, () =>
          rnd() < 0.5 ? "0" : "1",
        );
        return {
          i,
          left: (i / RAIN_COLUMNS) * 100 + rnd() * 2,
          duration: 14 + rnd() * 16,
          delay: -rnd() * 20,
          opacity: 0.05 + rnd() * 0.09,
          // Doubled so translating by exactly half the strip loops seamlessly.
          text: [...digits, ...digits],
        };
      }),
    [],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {columns.map((c) => (
        <div
          key={c.i}
          className="sig-rain absolute top-0 font-mono text-[12px] leading-[1.7] text-[#8b73ff] select-none"
          style={{
            left: `${c.left}%`,
            opacity: c.opacity,
            animation: `sig-fall ${c.duration}s linear ${c.delay}s infinite`,
          }}
        >
          {c.text.map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The page background + keyframes. Rendered once per screen. */
export function SignalBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
            background:
              "radial-gradient(700px 520px at 100% -5%, rgba(163,73,255,0.48) 0%, transparent 58%)," +
              "radial-gradient(620px 520px at -8% 105%, rgba(71,43,255,0.46) 0%, transparent 60%)," +
              "linear-gradient(180deg, #090822 0%, #0d0b2d 46%, #070817 100%)",
        }}
      />
      <BinaryRain />
      <style>{`
        @keyframes sig-fall { from { transform: translateY(-50%) } to { transform: translateY(0) } }
        @keyframes sig-pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.25 } }
        @keyframes sig-idle { 0%,100% { opacity: 0.55 } 50% { opacity: 1 } }
        @keyframes sig-spin { to { transform: rotate(360deg) } }
        @keyframes sig-sweep {
          0% { transform: translateX(-100%); opacity: 0 }
          35% { opacity: 1 }
          65% { opacity: 1 }
          100% { transform: translateX(100%); opacity: 0 }
        }
        @media (prefers-reduced-motion: reduce) {
          .sig-rain { animation: none !important }
        }
      `}</style>
    </>
  );
}

/** The frosted panel everything sits inside. */
export function SignalCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 w-full max-w-md rounded-[28px] border border-[#8e7bff]/20 bg-[#11103d]/85 p-6 shadow-[0_24px_80px_rgba(4,3,27,0.72),0_0_60px_rgba(105,70,255,0.16)] backdrop-blur-xl sm:p-7">
      {children}
    </div>
  );
}

/** One of the 2×2 info tiles, with the mint→cyan cap along its top edge. */
export function SignalTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#8e7bff]/20 bg-[#1a174d]/65 px-4 pb-3.5 pt-4">
      <span
        className="absolute inset-x-3 top-0 h-[2px] rounded-full"
        style={{ background: ACCENT_GRADIENT }}
      />
      <div className="text-[13px] font-bold text-[#fff8e7]/90">{label}</div>
      <div
        className={`mt-2 truncate font-mono text-[15px] ${accent ? "text-[#ffd768]" : "text-[#f5e9ff]/55"}`}
      >
        {value}
      </div>
    </div>
  );
}

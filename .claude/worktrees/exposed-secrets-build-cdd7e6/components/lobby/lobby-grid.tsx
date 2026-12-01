"use client";

import { useState } from "react";
import { Activity, Coins, Flame, ShieldCheck, Sparkles } from "lucide-react";
import { FinanceDrawerTrigger } from "@/components/protected/finance-drawer-trigger";
import { BannerSlider } from "@/components/promotions/banner-slider";
import { LobbyPromotionToasts } from "@/components/promotions/lobby-promotion-toasts";
import { LobbyPromotionModals } from "@/components/promotions/promotion-modal-client";
import { CARD_ART, CARD_ART_POSTER } from "@/components/protected/game-card-art";
import { type GameSlug, type RegistryGame } from "@/lib/games-catalogue";

type BannerPromos = React.ComponentProps<typeof BannerSlider>["promos"];
type ToastPromos = React.ComponentProps<typeof LobbyPromotionToasts>["toasts"];
type ModalPromos = React.ComponentProps<typeof LobbyPromotionModals>["modals"];

// Lobby filter chips. Membership is by slug so no registry/schema change is needed.
const CATEGORIES: { key: string; label: string; slugs: GameSlug[] | null }[] = [
  { key: "all", label: "All", slugs: null },
  { key: "crash", label: "Crash", slugs: ["skyrise", "limbo"] },
  { key: "cards", label: "Cards", slugs: ["hi-lo", "andar-bahar", "dragon-tiger", "teen-patti"] },
  { key: "arcade", label: "Arcade", slugs: ["dice-3d", "coinflip", "mines", "plinko", "keno", "dragon-tower"] },
];

function GameArt({ game, poster = false }: { game: RegistryGame; poster?: boolean }) {
  // Admin-uploaded image overrides the coded SVG art when present.
  if (game.cardImageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={game.cardImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />;
  }
  const Art = (poster ? CARD_ART_POSTER[game.slug] : undefined) ?? CARD_ART[game.slug];
  return Art ? <Art /> : null;
}

export function LobbyGrid({
  games,
  betCount,
  totalWagered,
  banner,
  toast,
  modal,
  onSelectGame,
}: {
  games: RegistryGame[];
  betCount: number;
  totalWagered: number;
  banner: BannerPromos;
  toast: ToastPromos;
  modal: ModalPromos;
  onSelectGame: (slug: GameSlug) => void;
}) {
  const [cat, setCat] = useState("all");

  const liveGames = games.filter((g) => g.status === "live");
  // Any number of games can be featured (admin-controlled). Falls back to the
  // first live game so the "Hot" rail is never empty.
  const explicitlyFeatured = liveGames.filter((g) => g.featured);
  const hotGames = explicitlyFeatured.length > 0 ? explicitlyFeatured : liveGames.slice(0, 1);
  // coming_soon + maintenance are shown greyed and are NOT playable.
  const soonGames = games.filter((g) => g.status === "coming_soon" || g.status === "maintenance");

  const active = CATEGORIES.find((c) => c.key === cat) ?? CATEGORIES[0];
  const shown = active.slugs ? liveGames.filter((g) => active.slugs!.includes(g.slug)) : liveGames;

  const wagered =
    totalWagered >= 1_000_000
      ? `${(totalWagered / 1_000_000).toFixed(1)}M`
      : totalWagered >= 1_000
        ? `${(totalWagered / 1_000).toFixed(0)}K`
        : totalWagered.toLocaleString("en-PK");

  return (
    <div className="flex-1 space-y-6 px-4 pb-4 pt-4">

      {/* ── Promo hero ── */}
      {banner.length > 0 ? (
        <BannerSlider promos={banner} />
      ) : (
        <div className="relative overflow-hidden rounded-[32px] border border-bp-accent/25 bg-[radial-gradient(circle_at_85%_10%,rgba(43,140,255,0.55),transparent_45%),radial-gradient(circle_at_0%_100%,rgba(34,211,238,0.22),transparent_50%),linear-gradient(160deg,#0a1a3d,#071126_60%,#050b1a)] p-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-bp-accent/20" />
          <div className="pointer-events-none absolute -right-2 top-4 h-28 w-28 rounded-full border border-bp-accent/15" />
          <div className="pointer-events-none absolute bottom-3 right-4 select-none font-bp-mono text-[84px] font-black leading-none text-white/[0.04]">
            100%
          </div>
          <div className="relative z-10 max-w-[78%]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1 font-bp-mono text-[10px] font-bold uppercase tracking-[0.18em] text-sky-200">
              <Sparkles className="h-3 w-3" /> Welcome bonus
            </span>
            <h2 className="mt-3 text-[26px] font-black leading-[1.05] tracking-tight text-bp-text">
              Double your
              <br />
              first deposit.
            </h2>
            <p className="mt-2 text-[12px] leading-relaxed text-white/50">
              100% match, credited instantly. No wagering requirement.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <FinanceDrawerTrigger
                action="deposit"
                className="inline-flex items-center gap-1.5 rounded-full bg-bp-accent px-5 py-2.5 font-bp-ui text-[13px] font-black text-white shadow-[0_0_24px_rgba(43,140,255,0.55)] transition-transform active:scale-[0.97]"
              >
                Claim now
              </FinanceDrawerTrigger>
              <FinanceDrawerTrigger
                action="withdraw"
                className="inline-flex items-center rounded-full border border-white/15 px-4 py-2.5 font-bp-ui text-[13px] font-semibold text-white/60 transition-colors hover:text-white"
              >
                Withdraw
              </FinanceDrawerTrigger>
            </div>
          </div>
        </div>
      )}

      {/* ── Live stats: one glass strip with dividers ── */}
      <div className="grid grid-cols-3 divide-x divide-white/[0.07] rounded-2xl border border-white/[0.07] bg-white/[0.025] py-3">
        <Stat icon={<Activity className="h-3.5 w-3.5 text-sky-300" />} label="Bets today" value={betCount.toLocaleString("en-PK")} />
        <Stat icon={<Coins className="h-3.5 w-3.5 text-bp-accent" />} label="Wagered PKR" value={wagered} />
        <Stat icon={<ShieldCheck className="h-3.5 w-3.5 text-bp-win" />} label="House edge" value="1%" />
      </div>

      {/* ── Toast / modal promotions ── */}
      {toast.length > 0 && <LobbyPromotionToasts toasts={toast} />}
      {modal.length > 0 && <LobbyPromotionModals modals={modal} />}

      {/* ── Hot right now: horizontal snap rail ── */}
      {hotGames.length > 0 && (
        <section className="space-y-3">
          <SectionTitle icon={<Flame className="h-4 w-4 text-bp-accent" />} title="Hot right now" />
          <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {hotGames.map((g) => (
              <button
                key={g.slug}
                type="button"
                onClick={() => onSelectGame(g.slug)}
                className={`group relative h-52 shrink-0 snap-start overflow-hidden rounded-[28px] border border-white/[0.08] text-left bg-gradient-to-br ${g.gradient} ${hotGames.length === 1 ? "w-full" : "w-[82%]"}`}
              >
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: `radial-gradient(circle at 65% 40%, ${g.glow ?? "transparent"}, transparent 60%)` }}
                />
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]">
                  <GameArt game={g} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-bp-bg via-bp-bg/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-[18px] font-black leading-tight text-bp-text">{g.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-white/55">{g.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-bp-accent px-3.5 py-2 text-[11px] font-black text-white shadow-[0_0_18px_rgba(43,140,255,0.55)]">
                    Play
                  </span>
                </div>
                {g.payoutLabel && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 font-bp-mono text-[10px] font-bold text-sky-200 backdrop-blur">
                    {g.payoutLabel}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── All games: filter chips + staggered poster grid ── */}
      <section className="space-y-3">
        <SectionTitle
          icon={<span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
          title="All games"
          trailing={<span className="font-bp-mono text-[11px] text-white/30">{shown.length} live</span>}
        />

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCat(c.key)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-[12px] font-bold transition-colors ${
                cat === c.key
                  ? "border-bp-accent bg-bp-accent text-white shadow-[0_0_16px_rgba(43,140,255,0.45)]"
                  : "border-white/[0.09] bg-white/[0.03] text-white/50 hover:text-white/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/30">No games in this category yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-6">
            {shown.map((game) => {
              const isNew = game.badge === "NEW";
              return (
                <button
                  key={game.slug}
                  type="button"
                  onClick={() => onSelectGame(game.slug)}
                  className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-[26px] border border-white/[0.07] text-left transition-all duration-200 hover:border-bp-accent/50 hover:shadow-[0_10px_34px_rgba(43,140,255,0.2)] bg-gradient-to-br ${game.gradient} [&:nth-child(even)]:translate-y-5`}
                >
                  {game.glow && (
                    <div
                      className="pointer-events-none absolute inset-0 opacity-70"
                      style={{ background: `radial-gradient(circle at 55% 40%, ${game.glow}, transparent 60%)` }}
                    />
                  )}
                  <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.05]">
                    <GameArt game={game} poster />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-bp-bg/95 via-bp-bg/25 to-transparent" />
                  <div className={`absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full px-2 py-0.5 backdrop-blur ${isNew ? "bg-sky-400/25" : "bg-black/40"}`}>
                    <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${isNew ? "bg-sky-300" : "bg-emerald-400"}`} />
                    <span className={`font-bp-mono text-[9px] font-bold uppercase ${isNew ? "text-sky-200" : "text-white/80"}`}>
                      {game.badge ?? "Live"}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="truncate text-[14px] font-black capitalize text-bp-text">{game.title}</p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="truncate text-[10px] text-white/50">{game.subtitle}</p>
                      {game.payoutLabel && (
                        <p className="shrink-0 rounded-full bg-bp-accent/20 px-2 py-0.5 font-bp-mono text-[10px] font-bold text-sky-200">
                          {game.payoutLabel}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Coming soon / under maintenance (greyed list rows, not playable) ── */}
      {soonGames.length > 0 && (
        <section className="space-y-3 pt-2">
          <SectionTitle icon={<span className="h-2 w-2 rounded-full bg-white/20" />} title="Unavailable" muted />
          <div className="space-y-2">
            {soonGames.map((game) => {
              const label = game.status === "maintenance" ? "Maintenance" : "Soon";
              return (
                <div
                  key={game.slug}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-2.5 opacity-60"
                >
                  <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${game.gradient} text-2xl grayscale`}>
                    {game.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-white/60">{game.title}</p>
                    <p className="truncate text-[10px] text-white/30">
                      {game.status === "maintenance" ? "Temporarily unavailable" : game.subtitle}
                    </p>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 font-bp-mono text-[9px] font-bold uppercase text-white/50">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function SectionTitle({
  icon,
  title,
  trailing,
  muted,
}: {
  icon: React.ReactNode;
  title: string;
  trailing?: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className={`text-[15px] font-black tracking-tight ${muted ? "text-white/30" : "text-bp-text"}`}>{title}</h3>
      </div>
      {trailing}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2">
      <span className="flex items-center gap-1.5 text-[10px] font-medium text-white/40">
        {icon}
        {label}
      </span>
      <span className="font-bp-mono text-[15px] font-black tabular-nums leading-none text-bp-text">{value}</span>
    </div>
  );
}

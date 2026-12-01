"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  FileText,
  HelpCircle,
  KeyRound,
  LogOut,
  Search,
  User,
  Users,
  Copy,
  Check,
  Pencil,
  Heart,
} from "lucide-react";

import { T } from "@/components/theme";
import { RecordsPanel } from "@/components/profile/records-panel";
import { PaymentsHistoryPanel } from "@/components/profile/payments-history-panel";
import { ProfileEditPanel } from "@/components/profile/profile-edit-panel";
import { InvitePanel } from "@/components/profile/invite-panel";
import { PlayerSearchModal } from "@/components/profile/player-search-modal";
import { ProtectedFinanceProvider, useFinanceDrawer } from "@/components/protected/finance-drawer-provider";
import { FinanceDrawerTrigger } from "@/components/protected/finance-drawer-trigger";

type Panel = null | "records" | "profile" | "invite" | "deposits" | "withdrawals";

/** Health colour bands — the admin Users table uses the same thresholds. */
function healthColor(health: number) {
  if (health > 50) return T.win;
  if (health > 20) return T.accent;
  return T.lose;
}

function HealthBar({ health }: { health: number }) {
  const color = healthColor(health);

  return (
    <div className="mt-5 flex items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 backdrop-blur">
      <Heart size={14} color={color} fill={color} className="shrink-0" />
      <span className="text-[9px] font-bold uppercase tracking-[2px] text-white/40">Health</span>
      <div
        role="progressbar"
        aria-label="Health"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={health}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]"
      >
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${health}%`, background: color, boxShadow: `0 0 10px ${color}99` }}
        />
      </div>
      <span className="min-w-[34px] text-right font-bp-mono text-xs font-extrabold" style={{ color }}>
        {health}%
      </span>
    </div>
  );
}

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async (e) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      aria-label="Copy"
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white/50 transition-colors hover:bg-bp-accent/20 hover:text-bp-accent"
    >
      {copied ? <Check size={11} color="#5eead4" /> : <Copy size={11} />}
    </button>
  );
}

type TileTone = "default" | "accent" | "danger";

/** Bento shortcut tile. */
function Tile({
  icon,
  label,
  hint,
  onClick,
  tone = "default",
  wide,
  tall,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onClick: () => void;
  tone?: TileTone;
  wide?: boolean;
  tall?: boolean;
}) {
  const palette =
    tone === "accent"
      ? "border-bp-accent/40 bg-gradient-to-br from-bp-accent to-[#1456c4] text-white shadow-[0_18px_40px_rgba(43,140,255,0.4)]"
      : tone === "danger"
        ? "border-bp-lose/20 bg-bp-lose/[0.07] text-bp-lose"
        : "border-white/[0.07] bg-bp-mid text-bp-text hover:border-bp-accent/40";
  const iconPalette =
    tone === "accent"
      ? "bg-white/20 text-white"
      : tone === "danger"
        ? "bg-bp-lose/15 text-bp-lose"
        : "bg-bp-accent/12 text-bp-accent";

  return (
    <button
      onClick={onClick}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[28px] border p-4 text-left transition-transform active:scale-[0.97] ${palette} ${
        wide ? "col-span-2" : ""
      } ${tall ? "min-h-[168px]" : "min-h-[112px]"}`}
    >
      {tone === "default" && (
        <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-bp-accent/15 blur-2xl transition-opacity group-hover:opacity-100" />
      )}
      <span className={`relative flex h-11 w-11 items-center justify-center rounded-2xl ${iconPalette}`}>{icon}</span>
      <span className="relative mt-4 block">
        <span className="block text-[15px] font-extrabold leading-tight">{label}</span>
        {hint && (
          <span className={`mt-0.5 block text-[11px] ${tone === "accent" ? "text-white/70" : "text-white/40"}`}>
            {hint}
          </span>
        )}
      </span>
      <ArrowUpRight
        className={`absolute right-4 top-4 h-4 w-4 ${tone === "accent" ? "text-white/70" : "text-white/25"}`}
      />
    </button>
  );
}

export interface ProfileClientProps {
  profile?: {
    id?: string;
    username?: string;
    display_name?: string;
    phone?: string;
    email?: string;
    avatar_url?: string;
    referral_code?: string;
    kyc_status?: string;
    health?: number;
    role?: string;
    created_at?: string;
  };
  wallet?: {
    balance: number;
    total_deposited: number;
    total_withdrawn: number;
    total_wagered: number;
    total_won: number;
    isLocked?: boolean;
    currency?: string;
  };
  betSummary?: { totalBets: number };
  referralSummary?: { referralCount: number; totalEarned: string };
  recentReferrals?: Array<{
    totalEarned: string;
    status: string;
    createdAt: string;
  }>;
  signOutAction: () => Promise<void>;
  defaultPanel?: "records" | "profile" | "invite";
}

/**
 * The header balance. The page's own `wallet` prop is only as fresh as the last
 * server render, so this follows the finance provider instead — it reloads the
 * wallet whenever a deposit or withdraw sheet closes and whenever a payout
 * settles — and falls back to the rendered value until that first load lands.
 * Must render inside <ProtectedFinanceProvider>.
 */
function LiveBalance({ fallback, fallbackCurrency }: { fallback: number; fallbackCurrency: string }) {
  const { balance, currency } = useFinanceDrawer();
  return (
    <>
      {balance === null ? fallbackCurrency : currency} {(balance ?? fallback).toLocaleString("en-PK")}
    </>
  );
}


export default function ProfileClient({
  profile,
  wallet,
  betSummary,
  referralSummary,
  recentReferrals = [],
  signOutAction,
  defaultPanel,
}: ProfileClientProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(defaultPanel ?? null);
  const [signingOut, setSigningOut] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const balance = wallet?.balance ?? 0;
  const currency = wallet?.currency ?? "PKR";
  const avatarLabel =
    profile?.display_name?.[0]?.toUpperCase() ??
    profile?.username?.[0]?.toUpperCase() ??
    "?";

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutAction();
  };

  const closePanel = () => setPanel(null);

  // Panels render inside the finance provider so the bottom nav (rendered by
  // the provider) stays visible, and inside a full-height shell so short panels
  // don't collapse to their content height.
  const panelNode =
    panel === "records" ? (
      <RecordsPanel onBack={closePanel} />
    ) : panel === "deposits" ? (
      <PaymentsHistoryPanel kind="deposit" onBack={closePanel} />
    ) : panel === "withdrawals" ? (
      <PaymentsHistoryPanel kind="withdrawal" onBack={closePanel} />
    ) : panel === "profile" ? (
      <ProfileEditPanel
        onBack={closePanel}
        profile={{
          id: profile?.id,
          username: profile?.username,
          display_name: profile?.display_name,
          phone: profile?.phone,
          email: profile?.email,
          avatar_url: profile?.avatar_url,
          created_at: profile?.created_at,
        }}
      />
    ) : panel === "invite" ? (
      <InvitePanel
        onBack={closePanel}
        referralCode={profile?.referral_code}
        recentReferrals={recentReferrals}
      />
    ) : null;

  if (panelNode) {
    return (
      <ProtectedFinanceProvider>
        {/* Pinned to the viewport so the panel never adds document height —
            in flow it could still push the page taller than the screen, which
            let the whole page scroll and dragged the action bar off the nav.
            z-30 keeps it under the bottom nav (z-50) and the finance sheets.
            The layer slides in from the right like a slide-over. */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
            display: "flex",
            justifyContent: "center",
            paddingBottom: "calc(64px + env(safe-area-inset-bottom))",
            background: "rgba(2,5,12,0.7)",
          }}
        >
          <motion.div
            key={panel}
            initial={{ x: 48, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              maxWidth: 600,
              minHeight: 0,
              overflow: "hidden",
              background: T.bg,
              fontFamily: T.uiFont,
              boxShadow: "-24px 0 60px rgba(0,0,0,0.5)",
            }}
          >
            {panelNode}
          </motion.div>
        </div>
      </ProtectedFinanceProvider>
    );
  }

  const stats = [
    { label: "Total Bets", value: String(betSummary?.totalBets ?? 0) },
    { label: "Referrals", value: String(referralSummary?.referralCount ?? 0) },
    { label: "Earned", value: `Rs ${Number(referralSummary?.totalEarned ?? 0).toLocaleString()}` },
  ];

  return (
    <ProtectedFinanceProvider>
      <div
        className="relative flex min-h-[100dvh] flex-col bg-bp-bg font-bp-ui text-bp-text"
        style={{ paddingBottom: "calc(80px + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto w-full max-w-[600px]">
          {/* ── Identity hero ── */}
          <div
            className="relative overflow-hidden rounded-b-[40px] px-5 pb-7"
            style={{
              paddingTop: "max(28px, env(safe-area-inset-top))",
              background:
                "radial-gradient(circle at 50% -10%, rgba(43,140,255,0.38), transparent 60%), linear-gradient(180deg, #0a1530 0%, #050b1a 100%)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
            }}
          >
            <div className="pointer-events-none absolute -left-16 top-24 h-48 w-48 rounded-full bg-bp-accent/15 blur-3xl" />

            <div className="relative flex flex-col items-center text-center">
              {/* Avatar with glow ring */}
              <div className="relative">
                <div className="rounded-full bg-gradient-to-br from-bp-accent via-sky-300 to-bp-accent p-[3px] shadow-[0_0_60px_rgba(43,140,255,0.6)]">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt="avatar"
                      className="h-[104px] w-[104px] rounded-full border-[3px] border-bp-bg object-cover"
                    />
                  ) : (
                    <div className="flex h-[104px] w-[104px] items-center justify-center rounded-full border-[3px] border-bp-bg bg-bp-mid font-bp-mono text-4xl font-black text-bp-accent">
                      {avatarLabel}
                    </div>
                  )}
                </div>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-bp-accent/60 bg-bp-bg px-2.5 py-0.5 font-bp-mono text-[10px] font-black text-bp-accent">
                  V0
                </span>
              </div>

              {/* Name + edit */}
              <div className="mt-5 flex items-center gap-2">
                <h1 className="text-[26px] font-black leading-none tracking-tight">
                  {profile?.display_name || profile?.username || "—"}
                </h1>
                <button
                  onClick={() => setPanel("profile")}
                  aria-label="Edit profile"
                  title="Edit profile"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bp-accent/15 text-bp-accent transition-colors hover:bg-bp-accent hover:text-white"
                >
                  <Pencil size={12} />
                </button>
              </div>

              {/* Chips */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {profile?.username && (
                  <span className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.05] py-1 pl-3 pr-1.5 text-[11px] text-white/60">
                    @{profile.username}
                    <CopyBtn value={profile.username} />
                  </span>
                )}
                <span className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.05] py-1 pl-3 pr-1.5 text-[11px] text-white/60">
                  ID: {profile?.id?.slice(0, 9) ?? "—"}
                  {profile?.id && <CopyBtn value={profile.id} />}
                </span>
              </div>

              {/* Balance */}
              <div className="mt-7 w-full">
                <p className="text-[10px] font-bold uppercase tracking-[3px] text-white/40">Wallet balance</p>
                <p className="mt-2 font-bp-mono text-[42px] font-black leading-none tracking-tight text-white [text-shadow:0_0_32px_rgba(43,140,255,0.7)]">
                  <LiveBalance fallback={balance} fallbackCurrency={currency} />
                </p>
              </div>

              {/* Deposit / Withdraw pills */}
              <div className="mt-6 grid w-full grid-cols-2 gap-3">
                <FinanceDrawerTrigger action="deposit" className="w-full">
                  <span className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-bp-accent text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(43,140,255,0.55)] transition-transform active:scale-95">
                    <ArrowDownToLine size={16} /> Deposit
                  </span>
                </FinanceDrawerTrigger>
                <FinanceDrawerTrigger action="withdraw" className="w-full">
                  <span className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] text-sm font-extrabold text-white backdrop-blur transition-transform active:scale-95">
                    <ArrowUpFromLine size={16} /> Withdraw
                  </span>
                </FinanceDrawerTrigger>
              </div>

              <div className="w-full">
                <HealthBar health={profile?.health ?? 50} />
              </div>
            </div>
          </div>

          {/* ── Stat tiles (horizontal scroll) ── */}
          <div className="-mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="min-w-[132px] flex-1 snap-start rounded-[26px] border border-white/[0.08] bg-bp-mid/90 px-4 py-4 shadow-[0_14px_30px_rgba(0,0,0,0.4)] backdrop-blur"
              >
                <p className="text-[9px] font-bold uppercase tracking-[2px] text-white/40">{stat.label}</p>
                <p className="mt-2 whitespace-nowrap font-bp-mono text-xl font-black text-bp-text">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* ── Bento shortcuts ── */}
          <div className="px-5 pt-7">
            <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[2.5px] text-white/35">Shortcuts</p>
            <div className="grid grid-cols-2 gap-3">
              <Tile
                tall
                tone="accent"
                icon={<FileText size={20} />}
                label="My records"
                hint="Details, bets, reports"
                onClick={() => setPanel("records")}
              />
              <div className="grid grid-rows-2 gap-3">
                <Tile
                  icon={<ArrowDownToLine size={18} />}
                  label="Deposits"
                  hint="History & status"
                  onClick={() => setPanel("deposits")}
                />
                <Tile
                  icon={<ArrowUpFromLine size={18} />}
                  label="Withdrawals"
                  hint="History & status"
                  onClick={() => setPanel("withdrawals")}
                />
              </div>

              <Tile
                icon={<Users size={20} />}
                label="Invite"
                hint="Get Rs 600"
                onClick={() => setPanel("invite")}
              />
              <Tile
                icon={<User size={20} />}
                label="Edit profile"
                hint="Photo & details"
                onClick={() => setPanel("profile")}
              />
              <Tile
                icon={<Search size={20} />}
                label="Search player"
                hint="By username or ID"
                onClick={() => setSearchOpen(true)}
              />
              <Tile
                icon={<HelpCircle size={20} />}
                label="Support"
                hint="FAQ & contact"
                onClick={() => router.push("/protected/support#faq")}
              />
              <Tile
                icon={<KeyRound size={20} />}
                label="Password"
                hint="Refresh credentials"
                onClick={() => router.push("/auth/update-password")}
              />
              <Tile
                tone="danger"
                icon={<LogOut size={20} />}
                label={signingOut ? "Signing out…" : "Sign out"}
                onClick={handleSignOut}
              />
            </div>
          </div>
        </div>
      </div>

      {searchOpen && <PlayerSearchModal onClose={() => setSearchOpen(false)} />}
    </ProtectedFinanceProvider>
  );
}

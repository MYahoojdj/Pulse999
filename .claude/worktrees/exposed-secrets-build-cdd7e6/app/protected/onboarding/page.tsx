"use client";

import { useState } from "react";
import { CheckCircle, Sparkles, Trophy, Gift } from "lucide-react";

const inputCls = "w-full bg-white/[0.03] border border-white/[0.07] rounded-full px-5 py-3.5 text-sm text-bp-text placeholder:text-white/25 focus:outline-none focus:border-bp-accent/50 transition-colors";

export default function OnboardingPage() {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername]       = useState("");
  const [error, setError]             = useState<string | null>(null);
  const [loading, setLoading]         = useState(false);
  const [done, setDone]               = useState(false);
  const [skipped, setSkipped]         = useState<string | null>(null);

  const save = async (payload: Record<string, unknown>) => {
    setLoading(true);
    setError(null);

    try {
      const res  = await fetch("/api/auth/onboarding", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }

      if (payload.skip) setSkipped(data.displayName ?? null);
      setDone(true);
      // Hard navigation, not router.push: the client Router Cache still holds
      // the entry for this route from the pre-profile redirect (proxy bounced
      // /protected → /protected/onboarding when display_name was empty). A soft
      // push would hit that cache, resolve to this very page, and leave the
      // component mounted on the "done" screen forever. A full load re-runs the
      // proxy with the freshly saved profile.
      setTimeout(() => window.location.replace("/"), payload.skip ? 2200 : 1500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) { setError("Please enter your display name."); return; }
    void save({ displayName: displayName.trim(), username: username.trim() });
  };

  if (done) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4" style={{ background: "#050b1a" }}>
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bp-win/15 blur-[120px]" />
        <div className="relative w-full max-w-sm space-y-5 rounded-[40px] border border-white/[0.08] bg-white/[0.03] p-8 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-bp-win/40 bg-bp-win/10 shadow-[0_0_40px_rgba(94,234,212,0.35)]">
            <CheckCircle className="h-10 w-10 text-bp-win" />
          </div>
          <p className="text-[28px] font-black tracking-tight text-bp-text">Welcome aboard!</p>
          {skipped ? (
            <p className="text-sm text-white/45">
              We picked <span className="font-bold text-bp-accent">{skipped}</span> for you —
              change it any time in your profile.
            </p>
          ) : (
            <p className="text-sm text-white/45">Taking you to the lobby…</p>
          )}
          <div className="mx-auto h-1.5 w-32 overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full w-full animate-pulse rounded-full bg-bp-accent shadow-[0_0_12px_rgba(43,140,255,0.8)]" />
          </div>
        </div>
      </div>
    );
  }

  const step = displayName.trim() ? (username.trim() ? 3 : 2) : 1;

  return (
    <div className="relative min-h-screen overflow-hidden font-bp-ui" style={{ background: "#050b1a" }}>
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-bp-accent/30 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-80 w-80 rounded-full bg-bp-accent/10 blur-[120px]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-8">

        {/* Hero */}
        <div className="flex flex-1 flex-col justify-center pb-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-bp-accent shadow-[0_0_10px_rgba(43,140,255,0.9)]" />
              <span className="font-bp-mono text-[10px] font-bold uppercase tracking-[0.24em] text-white/60">New player</span>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-2 rounded-full transition-all ${n <= step ? "w-7 bg-bp-accent shadow-[0_0_10px_rgba(43,140,255,0.8)]" : "w-2 bg-white/15"}`}
                />
              ))}
            </div>
          </div>

          <div className="mb-5 flex -space-x-3">
            <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-bp-bg bg-bp-accent text-white shadow-[0_0_28px_rgba(43,140,255,0.55)]">
              <Sparkles className="h-6 w-6" />
            </span>
            <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-bp-bg bg-bp-win text-[#031b19] shadow-[0_0_24px_rgba(94,234,212,0.3)]">
              <Gift className="h-6 w-6" />
            </span>
            <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-bp-bg bg-sky-300 text-[#041421] shadow-[0_0_24px_rgba(125,211,252,0.3)]">
              <Trophy className="h-6 w-6" />
            </span>
          </div>

          <h1 className="text-[44px] font-black leading-[0.95] tracking-tight text-bp-text">
            Welcome to <span className="bg-gradient-to-r from-bp-accent to-sky-300 bg-clip-text text-transparent">Pulse999</span>
          </h1>
          <p className="mt-3 max-w-[300px] text-sm leading-relaxed text-white/50">
            Set up your profile to get started. You can change these later.
          </p>
        </div>

        {/* Form panel */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[36px] border border-bp-accent/25 bg-bp-mid/80 p-6 shadow-[0_0_0_6px_rgba(43,140,255,0.05),0_24px_80px_rgba(0,0,0,0.55),0_0_54px_rgba(43,140,255,0.18)] backdrop-blur-2xl"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-bp-accent text-[11px] font-black text-white">1</span>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Display name <span className="text-bp-lose">*</span></p>
            </div>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="How you appear to others"
              maxLength={40}
              className={inputCls}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-white/[0.05] text-[11px] font-black text-white/70">2</span>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">
                Username <span className="text-white/25 normal-case tracking-normal font-normal">(optional)</span>
              </p>
            </div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              placeholder="player_name"
              maxLength={20}
              className={inputCls}
            />
            <p className="pl-2 text-[10px] text-white/30">Lowercase letters, numbers, underscores only.</p>
          </div>

          {error && (
            <p className="rounded-2xl border border-bp-lose/20 px-4 py-3 text-xs font-semibold text-bp-lose"
              style={{ background: "rgba(255,93,115,0.07)" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !displayName.trim()}
            className="h-14 w-full rounded-full bg-bp-accent text-sm font-black uppercase tracking-wider text-white shadow-[0_0_28px_rgba(43,140,255,0.55)] transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
          >
            {loading ? "Saving…" : "Enter the lobby"}
          </button>

          <button
            type="button"
            onClick={() => void save({ skip: true })}
            disabled={loading}
            className="w-full rounded-full py-2 text-xs font-semibold text-white/40 transition-colors hover:text-white/70 disabled:opacity-40"
          >
            Skip — pick a name for me
          </button>
        </form>

      </div>
    </div>
  );
}

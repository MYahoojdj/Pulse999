"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { X } from "lucide-react";

const DISMISS_KEY = "pwa_install_dismissed_at";
const DISMISS_DURATION = 60 * 60 * 1000; // 1 hour
const INSTALL_SETTLE_MS = 1800;
const HIDDEN_PATHS = ["/auth", "/protected/onboarding"];

type DeferredPrompt = Event & {
  prompt: () => Promise<void> | void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallState = "idle" | "prompting" | "accepted" | "installed" | "unavailable";

declare global {
  interface Window {
    __pwaPrompt?: DeferredPrompt;
  }
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function wasDismissedRecently() {
  try {
    const ts = localStorage.getItem(DISMISS_KEY);
    return ts ? Date.now() - Number(ts) < DISMISS_DURATION : false;
  } catch {
    return false;
  }
}

function saveDismiss() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {}
}

function isHiddenPath(pathname: string) {
  return HIDDEN_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export function PWAInstallPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [installState, setInstallState] = useState<InstallState>("idle");
  const [progress, setProgress] = useState(0);
  const promptRef = useRef<DeferredPrompt | null>(null);

  // Hide whenever the user navigates to an auth or onboarding route.
  useEffect(() => {
    if (isHiddenPath(pathname)) setVisible(false);
  }, [pathname]);

  useEffect(() => {
    if (isStandalone() || wasDismissedRecently()) return;

    const show = (prompt: DeferredPrompt) => {
      if (isHiddenPath(window.location.pathname)) return;
      promptRef.current = prompt;
      setInstallState("idle");
      setProgress(0);
      setVisible(true);
    };

    if (window.__pwaPrompt) {
      show(window.__pwaPrompt);
    }

    const promptHandler = (event: Event) => {
      if (wasDismissedRecently()) return;
      event.preventDefault();
      const prompt = event as DeferredPrompt;
      window.__pwaPrompt = prompt;
      show(prompt);
    };

    const installedHandler = () => {
      promptRef.current = null;
      window.__pwaPrompt = undefined;
      setInstallState("installed");
      setProgress(100);
      window.setTimeout(() => setVisible(false), INSTALL_SETTLE_MS);
    };

    window.addEventListener("beforeinstallprompt", promptHandler);
    window.addEventListener("appinstalled", installedHandler);

    return () => {
      window.removeEventListener("beforeinstallprompt", promptHandler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  useEffect(() => {
    if (installState !== "prompting" && installState !== "accepted") return;

    const target = installState === "prompting" ? 72 : 94;
    const timer = window.setInterval(() => {
      setProgress((current) =>
        Math.min(target, current + (installState === "prompting" ? 8 : 3)),
      );
    }, 240);

    return () => window.clearInterval(timer);
  }, [installState]);

  const resetPrompt = () => {
    promptRef.current = null;
    window.__pwaPrompt = undefined;
  };

  const dismiss = () => {
    if (installState === "prompting" || installState === "accepted") return;
    saveDismiss();
    resetPrompt();
    setVisible(false);
  };

  const install = async () => {
    const prompt = promptRef.current ?? window.__pwaPrompt;

    if (!prompt || typeof prompt.prompt !== "function") {
      setInstallState("unavailable");
      return;
    }

    setInstallState("prompting");
    setProgress(18);

    try {
      // Chrome requires this to run directly from the button click.
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;

      resetPrompt();

      if (outcome === "accepted") {
        setInstallState("accepted");
        setProgress(86);
        window.setTimeout(() => {
          setProgress(100);
          setInstallState("installed");
          window.setTimeout(() => setVisible(false), INSTALL_SETTLE_MS);
        }, INSTALL_SETTLE_MS);
        return;
      }

      saveDismiss();
      setInstallState("idle");
      setProgress(0);
      setVisible(false);
    } catch {
      resetPrompt();
      setInstallState("unavailable");
      setProgress(0);
    }
  };

  if (!visible) return null;

  const isBusy = installState === "prompting" || installState === "accepted";
  const statusText =
    installState === "prompting"
      ? "Opening Chrome install prompt..."
      : installState === "accepted"
        ? "Installing Pulse999..."
        : installState === "installed"
          ? "Installed"
          : installState === "unavailable"
            ? "Chrome is not offering install right now. Use the address bar install icon or reload this page."
            : "Play faster in fullscreen - no browser bar, instant launch from your home screen.";

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center px-3 pb-3 sm:items-center sm:pb-0">
      <div className="absolute inset-0 bg-[#02060f]/70 backdrop-blur-md" onClick={dismiss} />

      <div className="relative w-full max-w-sm overflow-hidden rounded-[32px] border border-bp-accent/30 bg-bp-mid/95 shadow-[0_0_0_6px_rgba(43,140,255,0.06),0_0_60px_rgba(43,140,255,0.3),0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute -top-20 left-1/2 h-44 w-64 -translate-x-1/2 rounded-full bg-bp-accent/35 blur-3xl" />

        <button
          onClick={dismiss}
          disabled={isBusy}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.06] text-white/60 transition-all hover:bg-white/[0.12] hover:text-white active:scale-95 disabled:cursor-wait disabled:opacity-45"
          aria-label="Close install prompt"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative px-6 pb-6 pt-7">
          <div className="mb-4 flex">
            <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full border border-bp-accent/40 bg-bp-accent/15 shadow-[0_0_36px_rgba(43,140,255,0.45)]">
              <Image
                src="/brand/fav-icons/android-chrome-192x192.png"
                alt="Pulse999"
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
            </div>
          </div>

          <p className="mb-1.5 text-[26px] font-black leading-none tracking-tight text-bp-text">
            Install Pulse999
          </p>
          <p className="mb-5 text-[13px] leading-relaxed text-white/50">
            {statusText}
          </p>

          {installState !== "idle" && installState !== "unavailable" && (
            <div className="mb-4 overflow-hidden rounded-full border border-white/[0.08] bg-white/[0.04]">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-bp-accent via-[#4796ff] to-bp-win shadow-[0_0_12px_rgba(43,140,255,0.7)] transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              onClick={install}
              disabled={isBusy || installState === "installed"}
              className="h-12 w-full rounded-full bg-bp-accent text-[14px] font-black uppercase tracking-wider text-white shadow-[0_0_28px_rgba(43,140,255,0.55)] transition-all hover:opacity-95 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
            >
              {isBusy ? "Installing..." : installState === "installed" ? "Installed" : "Install App"}
            </button>
            <button
              onClick={dismiss}
              disabled={isBusy}
              className="h-11 w-full rounded-full border border-white/[0.1] bg-white/[0.04] text-[13px] font-semibold text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white/80 disabled:cursor-wait disabled:opacity-45"
            >
              Not Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

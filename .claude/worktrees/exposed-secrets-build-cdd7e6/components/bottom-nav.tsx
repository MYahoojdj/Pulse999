"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, Gift, Wallet, LogIn, Headphones, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinanceDrawer } from "@/components/protected/finance-drawer-provider";
import { useAuthModal } from "@/components/auth/auth-modal-provider";

// Floating pill dock: detached from the screen edge, the active tab expands into
// a labelled pill, and the wallet action is a raised diamond in the middle.
export function BottomNav({ isLoggedIn = true }: { isLoggedIn?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { openFinance } = useFinanceDrawer();
  const { openAuth } = useAuthModal();

  // Protected destinations open the login modal (with a return path) when the
  // visitor is logged out, otherwise navigate normally.
  const go = (href: string) => {
    if (isLoggedIn) router.push(href);
    else openAuth("login", { next: href });
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className="pointer-events-none fixed bottom-0 left-1/2 z-30 w-full max-w-[600px] -translate-x-1/2 px-4"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      <div className="pointer-events-auto relative flex h-[60px] items-center justify-between rounded-full border border-bp-accent/20 bg-bp-mid/90 px-2 shadow-[0_10px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <DockItem label="Home" icon={Home} active={isActive("/")} onClick={() => router.push("/")} />
        <DockItem label="Promo" icon={Gift} active={isActive("/protected/offers")} onClick={() => go("/protected/offers")} />

        {/* Raised diamond — Deposit when logged in, Login when not */}
        <button
          type="button"
          onClick={() => (isLoggedIn ? openFinance("deposit") : openAuth("login"))}
          aria-label={isLoggedIn ? "Deposit" : "Login"}
          className="relative -mt-9 grid h-14 w-14 shrink-0 rotate-45 place-items-center rounded-[18px] border-2 border-bp-bg bg-gradient-to-br from-[#5aa9ff] to-[#0863c9] text-white shadow-[0_6px_24px_rgba(43,140,255,0.65)] transition-transform active:scale-95"
        >
          <span className="-rotate-45">
            {isLoggedIn ? <Wallet size={22} strokeWidth={2.4} /> : <LogIn size={22} strokeWidth={2.4} />}
          </span>
        </button>

        <DockItem label="Support" icon={Headphones} active={isActive("/protected/support")} onClick={() => go("/protected/support")} />
        <DockItem label="Profile" icon={User} active={isActive("/protected/profile")} onClick={() => go("/protected/profile")} />
      </div>
    </nav>
  );
}

function DockItem({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 items-center justify-center gap-1.5 rounded-full transition-all duration-200",
        active
          ? "bg-bp-accent/15 px-3.5 text-bp-accent shadow-[inset_0_0_0_1px_rgba(43,140,255,0.35)]"
          : "w-11 text-white/45 hover:text-white/80",
      )}
    >
      <Icon size={19} strokeWidth={active ? 2.5 : 1.8} />
      {active && <span className="text-[11px] font-bold">{label}</span>}
    </button>
  );
}

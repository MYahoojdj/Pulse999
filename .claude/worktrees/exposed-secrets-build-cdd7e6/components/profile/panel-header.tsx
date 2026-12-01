"use client";

import { ArrowLeft } from "lucide-react";
import { T } from "../theme";

interface PanelHeaderProps {
    title: string;
    onBack: () => void;
    subtitle?: string;
}

/**
 * Slide-over layer header: a floating "Back" pill on the left, a big title
 * underneath, and a soft blue glow bleeding in from the top-right corner.
 */
export function PanelHeader({ title, onBack, subtitle }: PanelHeaderProps) {
    return (
        <div
            style={{
                position: "sticky",
                top: 0,
                zIndex: 10,
                flexShrink: 0,
                padding: "max(14px, env(safe-area-inset-top)) 18px 16px",
                background: `radial-gradient(circle at 100% 0%, rgba(43,140,255,0.22), transparent 55%), linear-gradient(180deg, ${T.bgMid} 0%, ${T.bg} 100%)`,
                borderBottomLeftRadius: 32,
                borderBottomRightRadius: 32,
                boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
            }}
        >
            <button
                onClick={onBack}
                aria-label="Back"
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    height: 34,
                    padding: "0 14px 0 10px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: T.textPrimary,
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: T.uiFont,
                    cursor: "pointer",
                    backdropFilter: "blur(10px)",
                    transition: "background 0.15s, border-color 0.15s",
                }}
                onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = T.accentBorder;
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(43,140,255,0.18)";
                }}
                onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.12)";
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.07)";
                }}
            >
                <ArrowLeft size={14} />
                Back
            </button>
            <h2
                style={{
                    marginTop: 14,
                    fontFamily: T.uiFont,
                    fontSize: 28,
                    fontWeight: 900,
                    lineHeight: 1.05,
                    letterSpacing: -0.8,
                    color: T.textPrimary,
                }}
            >
                {title}
            </h2>
            {subtitle && (
                <p style={{ marginTop: 6, fontSize: 12, color: T.textSub }}>{subtitle}</p>
            )}
        </div>
    );
}

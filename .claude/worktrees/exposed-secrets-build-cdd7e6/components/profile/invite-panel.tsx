"use client";

import { useState } from "react";
import { Copy, Check, Users, ArrowRight } from "lucide-react";
import { PanelHeader } from "./panel-header";
import { T } from "./../theme";

interface InvitePanelProps {
    onBack: () => void;
    referralCode?: string;
    recentReferrals?: Array<{
        totalEarned: string;
        status: string;
        createdAt: string;
    }>;
}

export function InvitePanel({ onBack, referralCode, recentReferrals = [] }: InvitePanelProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!referralCode) return;
        await navigator.clipboard.writeText(referralCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
    };

    return (
        <div
            className="relative w-full max-w-[600px] flex flex-col m-auto"
            style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
                background: T.bg,
                fontFamily: T.uiFont,
            }}
        >
            <PanelHeader title="Invite Friends" subtitle="Earn every time a friend deposits and bets." onBack={onBack} />

            <div
                style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    padding: "20px 18px 28px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 22,
                }}
            >
                {/* Ticket */}
                <div style={{ position: "relative", filter: "drop-shadow(0 20px 40px rgba(43,140,255,0.25))" }}>
                    <div
                        style={{
                            position: "relative",
                            overflow: "hidden",
                            borderRadius: 30,
                            border: "1px solid rgba(255,255,255,0.1)",
                            background: "linear-gradient(135deg, #16397a 0%, #0d2250 55%, #0a1530 100%)",
                        }}
                    >
                        <div
                            style={{
                                position: "absolute",
                                top: -40,
                                right: -40,
                                width: 160,
                                height: 160,
                                borderRadius: "50%",
                                background: "rgba(43,140,255,0.4)",
                                filter: "blur(40px)",
                            }}
                        />
                        <div style={{ position: "relative", padding: "22px 22px 24px", textAlign: "center" }}>
                            <p style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 3, color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>
                                Earn per referral
                            </p>
                            <p
                                style={{
                                    marginTop: 6,
                                    fontFamily: T.monoFont,
                                    fontSize: 40,
                                    fontWeight: 900,
                                    color: "#fff",
                                    letterSpacing: -1,
                                    textShadow: "0 0 30px rgba(43,140,255,0.8)",
                                }}
                            >
                                Rs 600
                            </p>
                        </div>

                        {/* perforation */}
                        <div style={{ position: "relative", height: 0 }}>
                            <span style={{ position: "absolute", left: -16, top: -16, width: 32, height: 32, borderRadius: "50%", background: T.bg }} />
                            <span style={{ position: "absolute", right: -16, top: -16, width: 32, height: 32, borderRadius: "50%", background: T.bg }} />
                            <div style={{ margin: "0 22px", borderTop: "2px dashed rgba(255,255,255,0.2)" }} />
                        </div>

                        <div style={{ position: "relative", padding: "20px 22px 22px" }}>
                            <p style={{ textAlign: "center", fontSize: 10, textTransform: "uppercase", letterSpacing: 2.5, color: "rgba(255,255,255,0.45)", fontWeight: 700 }}>
                                Your referral code
                            </p>
                            <p
                                style={{
                                    marginTop: 8,
                                    textAlign: "center",
                                    fontFamily: T.monoFont,
                                    fontSize: 26,
                                    fontWeight: 900,
                                    letterSpacing: 6,
                                    color: T.textPrimary,
                                    wordBreak: "break-all",
                                }}
                            >
                                {referralCode ?? "————————"}
                            </p>
                            <button
                                onClick={handleCopy}
                                disabled={!referralCode}
                                style={{
                                    marginTop: 16,
                                    width: "100%",
                                    height: 46,
                                    borderRadius: 999,
                                    border: "none",
                                    background: copied ? "#5eead4" : T.accent,
                                    color: copied ? "#042f2e" : "#fff",
                                    fontSize: 13,
                                    fontWeight: 800,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 8,
                                    cursor: referralCode ? "pointer" : "default",
                                    boxShadow: "0 10px 26px rgba(43,140,255,0.5)",
                                    transition: "all 0.15s",
                                }}
                            >
                                {copied ? <Check size={16} /> : <Copy size={16} />}
                                {copied ? "Copied" : "Copy code"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Go to invite page */}
                <a
                    href="/protected/invite"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "6px 6px 6px 20px",
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        textDecoration: "none",
                    }}
                >
                    <span style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>Open invite page</span>
                    <span
                        style={{
                            width: 38,
                            height: 38,
                            borderRadius: "50%",
                            background: T.accent,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <ArrowRight size={16} color="#fff" />
                    </span>
                </a>

                {/* Recent referrals */}
                <div>
                    <p style={{ marginBottom: 12, padding: "0 4px", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2.5, color: T.textMuted }}>
                        Recent referrals
                    </p>

                    {recentReferrals.length === 0 ? (
                        <div
                            style={{
                                padding: "28px 16px",
                                borderRadius: 28,
                                border: "1px dashed rgba(255,255,255,0.12)",
                                textAlign: "center",
                                fontSize: 12,
                                color: T.textMuted,
                            }}
                        >
                            <div
                                style={{
                                    width: 46,
                                    height: 46,
                                    margin: "0 auto 10px",
                                    borderRadius: "50%",
                                    background: T.accentDim,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <Users size={20} color={T.accent} />
                            </div>
                            No referrals yet. Share your code to start earning!
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {recentReferrals.map((item, i) => (
                                <div
                                    key={`${item.createdAt}-${i}`}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 12,
                                        padding: "8px 18px 8px 8px",
                                        borderRadius: 999,
                                        background: T.bgMid,
                                        border: `1px solid ${T.border}`,
                                    }}
                                >
                                    <span
                                        style={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: "50%",
                                            background: T.accentDim,
                                            color: T.accent,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontFamily: T.monoFont,
                                            fontSize: 12,
                                            fontWeight: 900,
                                            flexShrink: 0,
                                        }}
                                    >
                                        {i + 1}
                                    </span>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: 12, fontWeight: 700, color: T.textPrimary }}>Referral #{i + 1}</p>
                                        <p style={{ marginTop: 1, fontSize: 10, color: T.textMuted }}>
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div style={{ textAlign: "right" }}>
                                        <p style={{ fontFamily: T.monoFont, fontSize: 12, fontWeight: 700, color: T.accent }}>
                                            PKR {Number(item.totalEarned).toLocaleString("en-PK")}
                                        </p>
                                        <p style={{ marginTop: 1, fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: T.textMuted }}>
                                            {item.status}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

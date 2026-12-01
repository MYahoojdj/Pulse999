"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import type { DepositFilter, getAdminDepositsPage, PaymentClassFilter } from "@/lib/actions/admin";
import { adminCancelDeposit, adminForceCompleteDeposit, adminSetDepositPaymentClass } from "@/lib/actions/admin";
import { PaymentMethodLogo, paymentMethodLabel } from "@/components/payment-method-logo";
import { UserIdentity } from "../user-identity";
import { ListNav, ListResults, ListToolbar, UrlEmptyList, UrlFilterPills, UrlPagination, UrlSearch } from "../list-controls";
import { LIST_PAGE_SIZES } from "../list-params";
import { CARD, CARD_GRID, DateCell, PanelNote, TABLE_CARD, TD, TH, TR, fmtDateTime } from "../table-parts";
import { SyncStatusButton } from "./sync-status-button";

type DepositsPage = Awaited<ReturnType<typeof getAdminDepositsPage>>;
type DepositRow = DepositsPage["rows"][number];
type Decision = "approve" | "reject";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-sky-500/20 text-sky-400",
  confirmed: "bg-green-500/20 text-green-400",
  cancelled: "bg-red-500/20 text-red-400",
  failed: "bg-red-500/20 text-red-400",
};
const AUTO_SETTLED = new Set(["solidpay"]);
const isAuto = (d: DepositRow) => AUTO_SETTLED.has(d.gateway ?? "");

function metadataOf(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function senderRefOf(d: DepositRow) {
  const ref = metadataOf(d.metadata).sender_ref;
  return typeof ref === "string" && ref.trim() ? ref.trim() : null;
}

function paymentClassOf(d: DepositRow): PaymentClassFilter {
  return metadataOf(d.metadata).payment_class === "promotion" ? "promotion" : "actual";
}

function money(value: string | number) {
  return Number(value).toLocaleString("en-PK", { maximumFractionDigits: 2 });
}

function StatusChip({ status }: { status: string }) {
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_COLORS[status] ?? "bg-secondary text-muted-foreground"}`}>{status}</span>;
}

function ClassChip({ paymentClass }: { paymentClass: PaymentClassFilter }) {
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${paymentClass === "promotion" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>{paymentClass === "promotion" ? "Promotion / fake" : "Actual"}</span>;
}

function PayTo({ d }: { d: DepositRow }) {
  const label = paymentMethodLabel(d.gateway);
  return (
    <div className="flex min-w-0 items-center gap-2">
      {d.gateway && <PaymentMethodLogo gateway={d.gateway} label={label} size={24} />}
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[13px]" title={d.account_label ?? undefined}>{d.account_label ?? "—"}</p>
        {d.gateway && <p className="text-[11px] text-muted-foreground">{label}</p>}
      </div>
    </div>
  );
}

function ProofThumbnail({ d, onOpen }: { d: DepositRow; onOpen: () => void }) {
  if (isAuto(d)) return <span className="text-[11px] text-muted-foreground">Gateway deposit</span>;
  if (!d.proof_url) return <span className="text-[11px] text-muted-foreground">No proof</span>;
  return (
    <button type="button" onClick={onOpen} aria-label={`Open payment proof for ${d.display_name ?? d.username ?? "player"}`} className="group relative h-11 w-14 overflow-hidden rounded-lg border border-border/70 bg-secondary shadow-sm transition hover:border-primary/60 hover:ring-2 hover:ring-primary/25">
      {/* Proof URLs may be data URLs, so Next Image optimization is not appropriate. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={d.proof_url} alt="Payment proof thumbnail" className="h-full w-full object-cover transition group-hover:scale-105" />
    </button>
  );
}

function DecisionButtons({ onChoose }: { onChoose: (decision: Decision) => void }) {
  return <><button type="button" onClick={() => onChoose("approve")} className="h-7 whitespace-nowrap rounded-lg bg-green-500/15 px-2.5 text-xs text-green-400 transition-colors hover:bg-green-500/25">Approve</button><button type="button" onClick={() => onChoose("reject")} className="h-7 whitespace-nowrap rounded-lg bg-red-500/15 px-2.5 text-xs text-red-400 transition-colors hover:bg-red-500/25">Reject</button></>;
}

function PaymentClassToggle({ d, loading, onChange }: { d: DepositRow; loading: boolean; onChange: (next: PaymentClassFilter) => void }) {
  const promotion = paymentClassOf(d) === "promotion";
  return (
    <button type="button" role="switch" aria-checked={promotion} disabled={loading} onClick={() => onChange(promotion ? "actual" : "promotion")} className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full border border-border/70 bg-background/60 px-2 text-[10px] font-semibold transition hover:bg-accent disabled:opacity-60" title="Toggle payment accounting classification">
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span className={`relative h-4 w-7 rounded-full transition ${promotion ? "bg-amber-500/70" : "bg-emerald-500/70"}`}><span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition ${promotion ? "left-3.5" : "left-0.5"}`} /></span>}
      {promotion ? "Promotion / fake" : "Actual"}
    </button>
  );
}

function ConfirmationDialog({ decision, processing, error, onCancel, onConfirm }: { decision: Decision; processing: boolean; error: string | null; onCancel: () => void; onConfirm: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !processing) onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, processing]);

  const approving = decision === "approve";
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !processing) onCancel(); }}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="deposit-decision-title" className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary/80">Deposit review</p><h3 id="deposit-decision-title" className="mt-1 text-lg font-bold">{approving ? "Approve this payment?" : "Reject this payment?"}</h3></div><button type="button" onClick={onCancel} disabled={processing} aria-label="Close" className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40"><X className="h-4 w-4" /></button></div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">{approving ? "The payment will be confirmed as Actual and the player wallet will be credited immediately." : "The payment will be rejected and the player wallet will not be credited."}</p>
        {error && <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={onCancel} disabled={processing} className="h-10 rounded-xl border border-border px-4 text-sm font-medium hover:bg-accent disabled:opacity-50">Keep pending</button><button type="button" onClick={onConfirm} disabled={processing} className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-60 ${approving ? "bg-green-600 hover:bg-green-500" : "bg-red-600 hover:bg-red-500"}`}>{processing && <Loader2 className="h-4 w-4 animate-spin" />}{processing ? "Processing…" : approving ? "Confirm approval" : "Confirm rejection"}</button></div>
      </div>
    </div>
  );
}

function ProofViewer({ d, position, total, canPrevious, canNext, confirmationOpen, onPrevious, onNext, onClose, onDecision }: { d: DepositRow; position: number; total: number; canPrevious: boolean; canNext: boolean; confirmationOpen: boolean; onPrevious: () => void; onNext: () => void; onClose: () => void; onDecision: (decision: Decision) => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (confirmationOpen) return;
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" && canPrevious) onPrevious();
      if (event.key === "ArrowRight" && canNext) onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canNext, canPrevious, confirmationOpen, onClose, onNext, onPrevious]);
  const senderRef = senderRefOf(d);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-2 backdrop-blur-sm sm:p-5" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Payment proof viewer" className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3 sm:px-5"><div className="min-w-0"><p className="truncate font-semibold">{d.display_name || "Unnamed player"}</p><p className="truncate text-xs text-muted-foreground">{d.username ? `@${d.username}` : d.user_id}</p></div><div className="flex items-center gap-2">{d.status === "pending" && !isAuto(d) && <DecisionButtons onChoose={onDecision} />}<button type="button" onClick={onClose} aria-label="Close proof viewer" className="rounded-lg bg-secondary p-2 text-muted-foreground hover:bg-accent hover:text-foreground"><X className="h-4 w-4" /></button></div></header>
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-h-0 overflow-auto bg-black/35 p-3 sm:p-5">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={d.proof_url ?? ""} alt="Full payment proof" className="mx-auto max-h-[68vh] max-w-full rounded-xl border border-white/10 object-contain" /></div>
          <aside className="space-y-4 overflow-auto border-t border-border/70 p-4 text-sm lg:border-l lg:border-t-0"><div><p className="text-xs text-muted-foreground">Amount</p><p className="mt-0.5 font-mono text-lg font-bold">{money(d.amount)} {d.currency}</p></div><div><p className="text-xs text-muted-foreground">Status</p><div className="mt-1 flex flex-wrap gap-1.5"><StatusChip status={d.status} />{d.status === "confirmed" && <ClassChip paymentClass={paymentClassOf(d)} />}</div></div>{senderRef && <div><p className="text-xs text-muted-foreground">Sender reference / TID</p><p className="mt-0.5 break-all font-mono">{senderRef}</p></div>}</aside>
        </div>
        <footer className="flex items-center justify-between border-t border-border/70 px-4 py-3"><button type="button" onClick={onPrevious} disabled={!canPrevious} className="inline-flex h-9 items-center gap-1 rounded-lg bg-secondary px-3 text-xs hover:bg-accent disabled:opacity-35"><ChevronLeft className="h-4 w-4" /> Previous</button><span className="text-xs font-medium tabular-nums text-muted-foreground">{position} of {total}</span><button type="button" onClick={onNext} disabled={!canNext} className="inline-flex h-9 items-center gap-1 rounded-lg bg-secondary px-3 text-xs hover:bg-accent disabled:opacity-35">Next <ChevronRight className="h-4 w-4" /></button></footer>
      </div>
    </div>
  );
}

export function DepositsPanel({ data, narrowed, activeStatus }: { data: DepositsPage; narrowed: boolean; activeStatus?: DepositFilter }) {
  const router = useRouter();
  const { rows, counts } = data;
  const proofRows = useMemo(() => rows.filter((d) => !isAuto(d) && !!d.proof_url), [rows]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ depositId: string; decision: Decision } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [classifyingId, setClassifyingId] = useState<string | null>(null);
  const [classificationError, setClassificationError] = useState<string | null>(null);
  const selectedIndex = proofRows.findIndex((d) => d.id === selectedId);
  const selected = selectedIndex >= 0 ? proofRows[selectedIndex] : null;

  const chooseDecision = (depositId: string, decision: Decision) => { setDecisionError(null); setConfirmation({ depositId, decision }); };
  const confirmDecision = async () => {
    if (!confirmation) return;
    setProcessing(true); setDecisionError(null);
    try {
      if (confirmation.decision === "approve") await adminForceCompleteDeposit(confirmation.depositId);
      else await adminCancelDeposit(confirmation.depositId);
      setConfirmation(null); setSelectedId(null); router.refresh();
    } catch (error: unknown) { setDecisionError(error instanceof Error ? error.message : "The deposit could not be updated."); }
    finally { setProcessing(false); }
  };
  const changeClass = async (d: DepositRow, next: PaymentClassFilter) => {
    setClassifyingId(d.id); setClassificationError(null);
    try { await adminSetDepositPaymentClass(d.id, next); router.refresh(); }
    catch (error: unknown) { setClassificationError(error instanceof Error ? error.message : "Classification could not be updated."); }
    finally { setClassifyingId(null); }
  };
  const proof = (d: DepositRow) => <ProofThumbnail d={d} onOpen={() => setSelectedId(d.id)} />;
  const actions = (d: DepositRow, inCard = false) => {
    if (d.status === "confirmed" && activeStatus === "confirmed") return <PaymentClassToggle d={d} loading={classifyingId === d.id} onChange={(next) => changeClass(d, next)} />;
    if (d.status !== "pending") return null;
    return isAuto(d) ? <SyncStatusButton id={d.id} kind="deposit" compact={!inCard} /> : <DecisionButtons onChoose={(decision) => chooseDecision(d.id, decision)} />;
  };
  const confirmed = counts.confirmedPayments;

  return (
    <ListNav>
      <PanelNote>Manual deposits need a screenshot check before you approve or reject. Gateway deposits settle themselves — sync one only if a confirmation looks stuck.</PanelNote>
      {activeStatus === "confirmed" && <div className="grid gap-3 sm:grid-cols-3">{[["Total confirmed payments", confirmed.total, "text-green-300"], ["Actual payments", confirmed.actual, "text-emerald-300"], ["Promotion / fake payments", confirmed.promotion, "text-amber-300"]].map(([label, value, color]) => <div key={String(label)} className="rounded-2xl border border-border/70 bg-card/80 px-4 py-3"><p className="text-xs text-muted-foreground">{label}</p><p className={`mt-1 font-mono text-xl font-bold ${color}`}>PKR {money(value as number)}</p></div>)}</div>}
      <ListToolbar search={<UrlSearch label="Search deposits" placeholder="Player, phone, TID, reference or amount" />} filters={<div className="flex flex-col gap-2"><UrlFilterPills param="status" label="Filter deposits" clearParams={["class"]} options={[{ key: "", label: "All", count: counts.all }, { key: "pending", label: "Pending", count: counts.pending }, { key: "confirmed", label: "Confirmed", count: counts.confirmed }, { key: "declined", label: "Declined", count: counts.declined }]} />{activeStatus === "confirmed" && <UrlFilterPills param="class" label="Filter confirmed payment classification" options={[{ key: "", label: "Total", count: counts.confirmed }, { key: "actual", label: "Actual", count: confirmed.actualCount }, { key: "promotion", label: "Promotion / fake", count: confirmed.promotionCount }]} />}</div>} />
      {classificationError && <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">{classificationError}</p>}
      <ListResults>
        {rows.length === 0 ? <UrlEmptyList narrowed={narrowed} message={narrowed ? "No deposits match these filters." : "No deposits yet."} /> : <>
          <div className={CARD_GRID}>{rows.map((d) => <article key={d.id} className={CARD}><div className="flex items-start justify-between gap-3"><div className="min-w-0 flex-1"><UserIdentity user={{ ...d, id: d.user_id }} size={32} showEmail={false} /></div><span className="shrink-0 text-right font-mono text-base font-bold">{money(d.amount)}<span className="ml-1 text-[10px] font-normal text-muted-foreground">{d.currency}</span></span></div><div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/40 px-3 py-2"><PayTo d={d} /><div className="flex flex-col items-end gap-1"><StatusChip status={d.status} />{d.status === "confirmed" && <ClassChip paymentClass={paymentClassOf(d)} />}</div></div><div className="mt-2.5 flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] text-muted-foreground">{fmtDateTime(d.created_at)}</span><div className="flex flex-wrap items-center justify-end gap-1.5">{proof(d)}{actions(d, true)}</div></div></article>)}</div>
          <div className={TABLE_CARD}><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/60"><th className={`${TH} text-left`}>User</th><th className={`${TH} text-right`}>Amount</th><th className={`${TH} text-left`}>Pay to</th><th className={`${TH} text-left`}>Status</th><th className={`${TH} text-left`}>Proof</th><th className={`${TH} text-left`}>Date</th><th className={`${TH} text-right`}>Actions</th></tr></thead><tbody>{rows.map((d) => <tr key={d.id} className={TR}><td className={TD}><div className="max-w-[220px]"><UserIdentity user={{ ...d, id: d.user_id }} size={28} /></div></td><td className={`${TD} whitespace-nowrap text-right font-mono font-semibold`}>{money(d.amount)}<span className="ml-1 text-[10px] font-normal text-muted-foreground">{d.currency}</span></td><td className={TD}><div className="max-w-[180px]"><PayTo d={d} /></div></td><td className={TD}><div className="flex flex-col items-start gap-1"><StatusChip status={d.status} />{d.status === "confirmed" && <ClassChip paymentClass={paymentClassOf(d)} />}</div></td><td className={TD}>{proof(d)}</td><td className={TD}><DateCell value={d.created_at} /></td><td className={TD}><div className="flex items-center justify-end gap-1.5">{actions(d)}</div></td></tr>)}</tbody></table></div></div>
        </>}
      </ListResults>
      {rows.length > 0 && <UrlPagination page={data.page} pageCount={data.totalPages} pageSize={data.pageSize} total={data.total} overall={narrowed ? counts.all : null} sizes={LIST_PAGE_SIZES} />}
      {selected && <ProofViewer d={selected} position={selectedIndex + 1} total={proofRows.length} canPrevious={selectedIndex > 0} canNext={selectedIndex < proofRows.length - 1} confirmationOpen={!!confirmation} onPrevious={() => setSelectedId(proofRows[selectedIndex - 1]?.id ?? selected.id)} onNext={() => setSelectedId(proofRows[selectedIndex + 1]?.id ?? selected.id)} onClose={() => setSelectedId(null)} onDecision={(decision) => chooseDecision(selected.id, decision)} />}
      {confirmation && <ConfirmationDialog decision={confirmation.decision} processing={processing} error={decisionError} onCancel={() => !processing && setConfirmation(null)} onConfirm={confirmDecision} />}
    </ListNav>
  );
}

export default function ProtectedLoading() {
  return (
    <div className="fixed inset-0 flex h-screen items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(43,140,255,0.22),transparent_55%)] bg-bp-bg">
      <div className="flex flex-col items-center gap-6 rounded-[40px] border border-white/[0.06] bg-white/[0.03] px-10 py-9 shadow-[0_0_80px_rgba(43,140,255,0.25)] backdrop-blur">
        <img
          src="/brand/logo.svg"
          alt="Pulse999"
          className="h-14 w-auto animate-pulse"
        />
        <div className="flex gap-2 rounded-full bg-white/[0.05] px-3 py-1.5">
          <span className="h-2 w-2 animate-bounce rounded-full [animation-delay:-0.3s]" style={{ background: "#2b8cff" }} />
          <span className="h-2 w-2 animate-bounce rounded-full [animation-delay:-0.15s]" style={{ background: "white" }} />
          <span className="h-2 w-2 animate-bounce rounded-full" style={{ background: "#2b8cff", opacity: 0.5 }} />
        </div>
      </div>
    </div>
  );
}

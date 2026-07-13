export default function RiskBadge({ level }: { level: string }) {
  const styles =
    level === "HIGH"
      ? "bg-red-500/10 text-red-300 border-red-500/40"
      : level === "MEDIUM"
      ? "bg-amber-500/10 text-amber-300 border-amber-500/40"
      : "bg-emerald-500/10 text-emerald-300 border-emerald-500/40";

  const dot =
    level === "HIGH"
      ? "bg-red-500"
      : level === "MEDIUM"
      ? "bg-amber-400"
      : "bg-emerald-400";

  return (
    <span
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide border ${styles}`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${dot}`}
        />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${dot}`} />
      </span>
      {`${level} RISK — EU AI ACT`}
    </span>
  );
}

export default function MetricCard({
  label,
  value,
  sub,
  good,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  good?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-5 shadow-sm transition-shadow hover:shadow-md ${
        accent
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      <p
        className={`text-[11px] font-semibold uppercase tracking-wider ${
          accent ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-1.5 text-3xl font-bold tabular-nums ${
          accent
            ? "text-white"
            : good === true
            ? "text-emerald-700"
            : good === false
            ? "text-red-600"
            : "text-slate-900"
        }`}
      >
        {value}
      </p>
      {sub && (
        <p
          className={`mt-1 text-xs ${
            accent ? "text-slate-500" : "text-slate-400"
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

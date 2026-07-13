export default function ConfusionMatrix({
  matrix,
}: {
  matrix: number[][];
}) {
  const [[tn, fp], [fn, tp]] = matrix;
  const total = tn + fp + fn + tp;

  const cells = [
    { label: "True Negative", desc: "Bad credit, correctly declined", value: tn, tone: "bg-emerald-50 border-emerald-200 text-emerald-900" },
    { label: "False Positive", desc: "Bad credit, wrongly approved", value: fp, tone: "bg-red-50 border-red-300 text-red-900" },
    { label: "False Negative", desc: "Good credit, wrongly declined", value: fn, tone: "bg-amber-50 border-amber-200 text-amber-900" },
    { label: "True Positive", desc: "Good credit, correctly approved", value: tp, tone: "bg-emerald-50 border-emerald-200 text-emerald-900" },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid grid-cols-2 gap-3">
        {cells.map((c) => (
          <div key={c.label} className={`rounded-lg border p-4 ${c.tone}`}>
            <p className="text-2xl font-bold tabular-nums">{c.value}</p>
            <p className="text-xs font-semibold mt-0.5">{c.label}</p>
            <p className="text-[11px] opacity-70 mt-0.5">{c.desc}</p>
            <p className="text-[11px] opacity-50 mt-1 tabular-nums">
              {((c.value / total) * 100).toFixed(1)}% of test set
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500 leading-relaxed">
        The {fp} false positives are the costliest cell for a lender: applicants
        with bad credit approved for loans. Under EU AI Act Article 15 this is a
        robustness concern requiring monitoring.
      </p>
    </div>
  );
}

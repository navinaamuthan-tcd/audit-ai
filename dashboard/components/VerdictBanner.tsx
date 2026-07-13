export default function VerdictBanner({
  recommendation,
  findings,
}: {
  recommendation: string;
  findings: { attribute: string; metric: string; value: number; severity: string }[];
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-gradient-to-r from-red-50 to-orange-50 p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
          <svg
            className="h-5 w-5 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold uppercase tracking-wide text-red-800">
            Audit verdict: Remediation required
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-red-900/80">
            {recommendation}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {findings.map((f, i) => (
              <span
                key={i}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                  f.severity === "HIGH"
                    ? "bg-red-100 text-red-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {f.severity} &middot; {f.attribute} {f.metric.replace(/_/g, " ")} ={" "}
                {f.value}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

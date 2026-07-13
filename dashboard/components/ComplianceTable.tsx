type Gap = { area: string; status: string; detail: string };

const statusStyles: Record<string, string> = {
  "NON-COMPLIANT": "bg-red-100 text-red-800 border-red-200",
  PARTIAL: "bg-amber-100 text-amber-800 border-amber-200",
  COMPLIANT: "bg-emerald-100 text-emerald-800 border-emerald-200",
  RECOMMENDATION: "bg-blue-100 text-blue-800 border-blue-200",
  WARNING: "bg-orange-100 text-orange-800 border-orange-200",
};

export default function ComplianceTable({
  classification,
}: {
  classification: Record<string, unknown>;
}) {
  const rc = classification as {
    compliance_assessment: Gap[];
    system_classification: { article: string; rationale: string };
    fundamental_rights: { affected_rights: string[] };
    transparency_obligations: string[];
    required_documentation: string[];
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Legal classification
          </p>
          <p className="mt-1 text-sm text-slate-200">
            <span className="font-bold text-white">
              {rc.system_classification.article}
            </span>{" "}
            &mdash; {rc.system_classification.rationale}
          </p>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Requirement area
              </th>
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Finding
              </th>
            </tr>
          </thead>
          <tbody>
            {rc.compliance_assessment.map((g, i) => (
              <tr key={i} className="border-b border-slate-100 last:border-0">
                <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                  {g.area}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                      statusStyles[g.status] ||
                      "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {g.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-slate-600">{g.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ListCard
          title="Fundamental rights affected"
          items={rc.fundamental_rights.affected_rights}
        />
        <ListCard
          title="Transparency obligations"
          items={rc.transparency_obligations}
        />
        <ListCard
          title="Required documentation"
          items={rc.required_documentation}
        />
      </div>
    </div>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-600">
            <span className="mt-0.5 text-blue-600">&#9656;</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

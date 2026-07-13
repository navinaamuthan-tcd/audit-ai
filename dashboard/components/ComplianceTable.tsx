type Gap = { area: string; status: string; detail: string };

const statusColors: Record<string, string> = {
  "NON-COMPLIANT": "bg-red-100 text-red-800",
  PARTIAL: "bg-yellow-100 text-yellow-800",
  COMPLIANT: "bg-green-100 text-green-800",
  RECOMMENDATION: "bg-blue-100 text-blue-800",
  WARNING: "bg-orange-100 text-orange-800",
};

export default function ComplianceTable({
  classification,
}: {
  classification: Record<string, unknown>;
}) {
  const gaps = (classification as { compliance_assessment: Gap[] })
    .compliance_assessment;
  const rc = classification as {
    system_classification: { article: string; rationale: string };
    recommendation: string;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
        <p className="text-sm text-gray-600">
          <span className="font-semibold">{rc.system_classification.article}</span>{" "}
          &mdash; {rc.system_classification.rationale}
        </p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left px-4 py-2 font-medium text-gray-500">Area</th>
            <th className="text-left px-4 py-2 font-medium text-gray-500">Status</th>
            <th className="text-left px-4 py-2 font-medium text-gray-500">Detail</th>
          </tr>
        </thead>
        <tbody>
          {gaps.map((g, i) => (
            <tr key={i} className="border-b border-gray-100">
              <td className="px-4 py-3 font-medium text-gray-900">{g.area}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                    statusColors[g.status] || "bg-gray-100 text-gray-800"
                  }`}
                >
                  {g.status}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{g.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-4 py-3 bg-red-50 border-t border-red-200">
        <p className="text-sm font-medium text-red-800">{rc.recommendation}</p>
      </div>
    </div>
  );
}

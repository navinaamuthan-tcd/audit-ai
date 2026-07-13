"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LabelList,
} from "recharts";

type AttrResult = {
  statistical_parity: { rates: Record<string, number> };
  group_sizes: Record<string, number>;
};

export default function GroupRatesChart({
  audit,
}: {
  audit: Record<string, unknown>;
}) {
  const results = (audit as { attribute_results: Record<string, AttrResult> })
    .attribute_results;

  const rows: { name: string; rate: number; n: number; group: string }[] = [];
  for (const [attr, data] of Object.entries(results)) {
    for (const [group, rate] of Object.entries(data.statistical_parity.rates)) {
      rows.push({
        name: group,
        rate: +(rate * 100).toFixed(1),
        n: data.group_sizes[group],
        group: attr,
      });
    }
  }

  const maxRate = Math.max(...rows.map((r) => r.rate));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs text-slate-500 mb-3">
        Approval rate by protected group. The gap between the 18-25 cohort and
        older applicants drives the disparate-impact failure.
      </p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={rows} margin={{ top: 20, right: 10, left: -15 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis
            unit="%"
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <Tooltip
            formatter={(v, _n, item) => [
              `${v}% approved (n=${(item as { payload: { n: number } }).payload.n})`,
              "Approval rate",
            ]}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <ReferenceLine
            y={maxRate * 0.8}
            stroke="#dc2626"
            strokeDasharray="5 4"
            label={{
              value: "four-fifths line",
              fontSize: 10,
              fill: "#dc2626",
              position: "insideTopRight",
            }}
          />
          <Bar dataKey="rate" radius={[6, 6, 0, 0]} maxBarSize={56}>
            <LabelList
              dataKey="rate"
              position="top"
              formatter={(v) => `${v}%`}
              style={{ fontSize: 11, fill: "#475569", fontWeight: 600 }}
            />
            {rows.map((r, i) => (
              <Cell
                key={i}
                fill={
                  r.rate < maxRate * 0.8
                    ? "#dc2626"
                    : r.group === "gender"
                    ? "#0f766e"
                    : "#1d4ed8"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-teal-700" /> gender
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-700" /> age group
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-600" /> below four-fifths threshold
        </span>
      </div>
    </div>
  );
}

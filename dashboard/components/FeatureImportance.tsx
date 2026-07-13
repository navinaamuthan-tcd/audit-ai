"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

const PROTECTED = new Set(["age", "personal_status"]);

export default function FeatureImportance({
  features,
}: {
  features: Record<string, number>;
}) {
  const data = Object.entries(features)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, value]) => ({
      name,
      value: +value.toFixed(4),
      sensitive: PROTECTED.has(name),
    }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs text-slate-500 mb-3">
        Age ranks among the model&apos;s top predictors, so the age bias is
        learned directly from the feature, not incidental.
      </p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 40, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, "auto"]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 12, fill: "#475569" }}
            width={110}
          />
          <Tooltip
            formatter={(v) => [Number(v).toFixed(4), "Importance"]}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={22}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.sensitive ? "#dc2626" : "#1d4ed8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-700" /> feature
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-600" /> protected attribute
        </span>
      </div>
    </div>
  );
}

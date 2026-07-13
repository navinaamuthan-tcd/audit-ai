"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function FeatureImportance({
  features,
}: {
  features: Record<string, number>;
}) {
  const data = Object.entries(features)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, value]) => ({ name, value: +value.toFixed(4) }));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} layout="vertical" margin={{ left: 100, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, "auto"]} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={95} />
          <Tooltip formatter={(v) => [Number(v).toFixed(4), "Importance"]} />
          <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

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
} from "recharts";

type AttrResult = {
  statistical_parity: { spd: number; fair: boolean };
  disparate_impact: { di: number; fair: boolean };
  equalized_odds: { eod: number; fair: boolean };
};

export default function FairnessChart({
  audit,
}: {
  audit: Record<string, unknown>;
}) {
  const results = (audit as { attribute_results: Record<string, AttrResult> })
    .attribute_results;

  const rows: { name: string; value: number; fair: boolean; threshold: number }[] = [];

  for (const [attr, data] of Object.entries(results)) {
    rows.push({
      name: `${attr} SPD`,
      value: data.statistical_parity.spd,
      fair: data.statistical_parity.fair,
      threshold: 0.1,
    });
    rows.push({
      name: `${attr} DI`,
      value: data.disparate_impact.di,
      fair: data.disparate_impact.fair,
      threshold: 0.8,
    });
    rows.push({
      name: `${attr} EOD`,
      value: data.equalized_odds.eod,
      fair: data.equalized_odds.fair,
      threshold: 0.1,
    });
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={rows} layout="vertical" margin={{ left: 90, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 1]} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={85} />
          <Tooltip
            formatter={(v) => {
              const num = typeof v === "number" ? v : Number(v);
              return num.toFixed(4);
            }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {rows.map((r, i) => (
              <Cell
                key={i}
                fill={r.fair ? "#16a34a" : "#dc2626"}
              />
            ))}
          </Bar>
          <ReferenceLine x={0.1} stroke="#f59e0b" strokeDasharray="4 4" label="SPD/EOD" />
          <ReferenceLine x={0.8} stroke="#3b82f6" strokeDasharray="4 4" label="DI" />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-green-600" /> Pass
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-red-600" /> Fail
        </span>
      </div>
    </div>
  );
}

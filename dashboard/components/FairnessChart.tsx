"use client";

import { useState } from "react";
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

type MetricDetail = {
  spd?: number;
  di?: number;
  eod?: number;
  fair: boolean;
};

type AttrResult = {
  statistical_parity: MetricDetail;
  disparate_impact: MetricDetail;
  equalized_odds: MetricDetail;
};

const METRIC_META = [
  {
    key: "statistical_parity",
    field: "spd",
    label: "Statistical Parity Difference",
    short: "SPD",
    threshold: 0.1,
    rule: "< 0.10",
  },
  {
    key: "disparate_impact",
    field: "di",
    label: "Disparate Impact Ratio",
    short: "DI",
    threshold: 0.8,
    rule: "0.80 – 1.25",
  },
  {
    key: "equalized_odds",
    field: "eod",
    label: "Equalized Odds Difference",
    short: "EOD",
    threshold: 0.1,
    rule: "< 0.10",
  },
] as const;

export default function FairnessChart({
  audit,
}: {
  audit: Record<string, unknown>;
}) {
  const results = (audit as { attribute_results: Record<string, AttrResult> })
    .attribute_results;
  const attrs = Object.keys(results);
  const [active, setActive] = useState(attrs[0]);

  const data = results[active];
  const rows = METRIC_META.map((m) => {
    const detail = data[m.key as keyof AttrResult] as MetricDetail;
    const value = detail[m.field as keyof MetricDetail] as number;
    return {
      name: m.short,
      label: m.label,
      rule: m.rule,
      value,
      threshold: m.threshold,
      fair: detail.fair,
    };
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        {attrs.map((a) => (
          <button
            key={a}
            onClick={() => setActive(a)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              active === a
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {a.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 30 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            type="number"
            domain={[0, 1]}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 12, fill: "#475569", fontWeight: 600 }}
            width={44}
          />
          <Tooltip
            formatter={(v) => Number(v).toFixed(4)}
            labelFormatter={(l) => {
              const r = rows.find((x) => x.name === l);
              return r ? `${r.label} (rule: ${r.rule})` : l;
            }}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <ReferenceLine x={0.1} stroke="#f59e0b" strokeDasharray="4 4" />
          <ReferenceLine x={0.8} stroke="#3b82f6" strokeDasharray="4 4" />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28}>
            {rows.map((r, i) => (
              <Cell key={i} fill={r.fair ? "#059669" : "#dc2626"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center justify-between py-2 text-xs">
            <span className="text-slate-600">
              {r.label}{" "}
              <span className="text-slate-400">({r.rule})</span>
            </span>
            <span className="flex items-center gap-2 tabular-nums font-semibold text-slate-800">
              {r.value.toFixed(4)}
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  r.fair
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {r.fair ? "PASS" : "FAIL"}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

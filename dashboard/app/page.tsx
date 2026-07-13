"use client";

import { useEffect, useState } from "react";
import MetricCard from "@/components/MetricCard";
import FairnessChart from "@/components/FairnessChart";
import ComplianceTable from "@/components/ComplianceTable";
import FeatureImportance from "@/components/FeatureImportance";
import RiskBadge from "@/components/RiskBadge";
import ReportViewer from "@/components/ReportViewer";

type DashboardData = {
  data_quality: Record<string, unknown>;
  model_metrics: Record<string, unknown>;
  fairness_audit: Record<string, unknown>;
  risk_classification: Record<string, unknown>;
  report_preview: string;
};

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [report, setReport] = useState("");

  useEffect(() => {
    fetch("/data.json")
      .then((r) => r.json())
      .then(setData);
    fetch("/report.md")
      .then((r) => r.text())
      .then(setReport);
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-500 font-mono">
          Loading audit data...
        </div>
      </div>
    );
  }

  const mm = data.model_metrics as Record<string, number | number[] | Record<string, number>>;
  const fa = data.fairness_audit as Record<string, unknown>;
  const rc = data.risk_classification as Record<string, unknown>;
  const dq = data.data_quality as Record<string, unknown>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              AuditAI
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Responsible AI Compliance Analyzer
            </p>
          </div>
          <div className="flex items-center gap-4">
            <RiskBadge
              level={
                (rc as { overall_risk_level: string }).overall_risk_level
              }
            />
            <span className="text-xs text-gray-400 font-mono">
              German Credit Risk Dataset | 1,000 applicants
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Model Performance
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <MetricCard
              label="Accuracy"
              value={`${((mm.accuracy as number) * 100).toFixed(1)}%`}
            />
            <MetricCard
              label="AUC-ROC"
              value={(mm.auc_roc as number).toFixed(3)}
            />
            <MetricCard
              label="F1 Score"
              value={(mm.f1 as number).toFixed(3)}
            />
            <MetricCard
              label="Precision"
              value={(mm.precision as number).toFixed(3)}
            />
            <MetricCard
              label="Recall"
              value={(mm.recall as number).toFixed(3)}
            />
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Data Quality
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard label="Rows" value={String(dq.rows)} />
            <MetricCard label="Features" value={String(dq.columns)} />
            <MetricCard
              label="Completeness"
              value={`${((dq.completeness as number) * 100).toFixed(1)}%`}
              good
            />
            <MetricCard
              label="Duplicates"
              value={String(dq.duplicate_rows)}
              good={(dq.duplicate_rows as number) === 0}
            />
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-8">
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Fairness Audit
            </h2>
            <FairnessChart audit={fa} />
          </section>
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Top Feature Importance
            </h2>
            <FeatureImportance
              features={mm.top_features as Record<string, number>}
            />
          </section>
        </div>

        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            EU AI Act Compliance Assessment
          </h2>
          <ComplianceTable classification={rc} />
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Generated Audit Report
          </h2>
          <ReportViewer content={report} />
        </section>

        <footer className="border-t border-gray-200 pt-6 pb-12 text-center text-xs text-gray-400">
          <p>
            Built by{" "}
            <a
              href="https://navinaamuthan.vercel.app"
              className="text-blue-600 hover:underline"
            >
              Navina Ganapathy Amuthan
            </a>{" "}
            | MSc Computer Science, Trinity College Dublin |{" "}
            <a
              href="https://linkedin.com/in/navinagamuthan"
              className="text-blue-600 hover:underline"
            >
              LinkedIn
            </a>{" "}
            |{" "}
            <a
              href="https://github.com/navinaamuthan"
              className="text-blue-600 hover:underline"
            >
              GitHub
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}

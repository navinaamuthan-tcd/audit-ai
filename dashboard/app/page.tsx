"use client";

import { useEffect, useState } from "react";
import MetricCard from "@/components/MetricCard";
import FairnessChart from "@/components/FairnessChart";
import GroupRatesChart from "@/components/GroupRatesChart";
import ComplianceTable from "@/components/ComplianceTable";
import FeatureImportance from "@/components/FeatureImportance";
import ConfusionMatrix from "@/components/ConfusionMatrix";
import RiskBadge from "@/components/RiskBadge";
import VerdictBanner from "@/components/VerdictBanner";
import ReportViewer from "@/components/ReportViewer";

type DashboardData = {
  data_quality: Record<string, unknown>;
  model_metrics: Record<string, unknown>;
  fairness_audit: Record<string, unknown>;
  risk_classification: Record<string, unknown>;
  report_preview: string;
};

const NAV = [
  { id: "performance", label: "Performance" },
  { id: "fairness", label: "Fairness" },
  { id: "compliance", label: "EU AI Act" },
  { id: "data", label: "Data Quality" },
  { id: "report", label: "Audit Report" },
];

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
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse font-mono text-sm text-slate-400">
          Loading audit data...
        </div>
      </div>
    );
  }

  const mm = data.model_metrics as Record<
    string,
    number | number[][] | Record<string, number>
  >;
  const fa = data.fairness_audit as Record<string, unknown>;
  const rc = data.risk_classification as Record<string, unknown>;
  const dq = data.data_quality as Record<string, unknown>;
  const findings = (fa as {
    risk_findings: {
      attribute: string;
      metric: string;
      value: number;
      severity: string;
    }[];
  }).risk_findings;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero header */}
      <header className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 pt-10 pb-8 md:px-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 font-bold">
                  A
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">AuditAI</h1>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Responsible AI Compliance Analyzer
                  </p>
                </div>
              </div>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300">
                An end-to-end algorithm assurance pipeline: it trains a credit
                risk model, quantifies bias across protected attributes,
                classifies the system under the EU AI Act, and generates a
                consulting-grade audit report.
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <RiskBadge
                level={(rc as { overall_risk_level: string }).overall_risk_level}
              />
              <span className="font-mono text-[11px] text-slate-500">
                German Credit Risk Dataset &middot; 1,000 applicants &middot; 20
                features
              </span>
            </div>
          </div>
        </div>
        {/* Sticky-ish section nav */}
        <nav className="border-t border-slate-800">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-6 md:px-8">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-xs font-semibold text-slate-400 transition-colors hover:border-blue-500 hover:text-white"
              >
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-6 py-10 md:px-8">
        {/* Verdict */}
        <VerdictBanner
          recommendation={(rc as { recommendation: string }).recommendation}
          findings={findings}
        />

        {/* Model performance */}
        <section id="performance" className="scroll-mt-6">
          <SectionHeading
            index="01"
            title="Model Performance"
            sub="Gradient boosting classifier, 5-fold cross-validated"
          />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            <MetricCard
              label="Accuracy"
              value={`${((mm.accuracy as number) * 100).toFixed(1)}%`}
              sub="test set, n=200"
            />
            <MetricCard
              label="AUC-ROC"
              value={(mm.auc_roc as number).toFixed(3)}
              sub="discrimination power"
            />
            <MetricCard
              label="F1 Score"
              value={(mm.f1 as number).toFixed(3)}
              sub="precision-recall balance"
            />
            <MetricCard
              label="Precision"
              value={(mm.precision as number).toFixed(3)}
              sub="of approvals, truly good"
            />
            <MetricCard
              label="Recall"
              value={(mm.recall as number).toFixed(3)}
              sub="good credit captured"
            />
            <MetricCard
              label="CV Mean"
              value={(mm.cv_mean as number).toFixed(3)}
              sub={`±${(mm.cv_std as number).toFixed(3)} (stable)`}
              accent
            />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-700">
                Confusion matrix
              </h3>
              <ConfusionMatrix matrix={mm.confusion_matrix as number[][]} />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-700">
                Top feature importance
              </h3>
              <FeatureImportance
                features={mm.top_features as Record<string, number>}
              />
            </div>
          </div>
        </section>

        {/* Fairness */}
        <section id="fairness" className="scroll-mt-6">
          <SectionHeading
            index="02"
            title="Fairness Audit"
            sub="Statistical parity, disparate impact, and equalized odds across protected attributes"
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-700">
                Fairness metrics by attribute
              </h3>
              <FairnessChart audit={fa} />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-700">
                Approval rates by group
              </h3>
              <GroupRatesChart audit={fa} />
            </div>
          </div>
        </section>

        {/* Compliance */}
        <section id="compliance" className="scroll-mt-6">
          <SectionHeading
            index="03"
            title="EU AI Act Compliance"
            sub="Regulation (EU) 2024/1689 — high-risk classification and article-by-article assessment"
          />
          <ComplianceTable classification={rc} />
        </section>

        {/* Data quality */}
        <section id="data" className="scroll-mt-6">
          <SectionHeading
            index="04"
            title="Data Quality"
            sub="Article 10 data governance profiling"
          />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <MetricCard label="Rows" value={String(dq.rows)} sub="applicants" />
            <MetricCard
              label="Features"
              value={String(dq.columns)}
              sub="incl. derived attributes"
            />
            <MetricCard
              label="Completeness"
              value={`${((dq.completeness as number) * 100).toFixed(1)}%`}
              sub="no missing cells"
              good
            />
            <MetricCard
              label="Duplicates"
              value={String(dq.duplicate_rows)}
              sub="exact duplicate rows"
              good={(dq.duplicate_rows as number) === 0}
            />
          </div>
        </section>

        {/* Report */}
        <section id="report" className="scroll-mt-6">
          <SectionHeading
            index="05"
            title="Audit Report"
            sub="LLM-generated engagement deliverable grounded in the pipeline's quantitative findings"
          />
          <ReportViewer content={report} />
        </section>

        <footer className="border-t border-slate-200 pt-6 pb-10 text-center text-xs text-slate-400">
          <p>
            Built by{" "}
            <a
              href="https://navinaamuthan.vercel.app"
              className="font-medium text-blue-600 hover:underline"
            >
              Navina Ganapathy Amuthan
            </a>{" "}
            | MSc Computer Science, Trinity College Dublin |{" "}
            <a
              href="https://linkedin.com/in/navinagamuthan"
              className="font-medium text-blue-600 hover:underline"
            >
              LinkedIn
            </a>{" "}
            |{" "}
            <a
              href="https://github.com/navinaamuthan-tcd/audit-ai"
              className="font-medium text-blue-600 hover:underline"
            >
              GitHub
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}

function SectionHeading({
  index,
  title,
  sub,
}: {
  index: string;
  title: string;
  sub: string;
}) {
  return (
    <div className="mb-5 flex items-baseline gap-3">
      <span className="font-mono text-sm font-bold text-blue-600">{index}</span>
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        <p className="text-xs text-slate-500">{sub}</p>
      </div>
    </div>
  );
}

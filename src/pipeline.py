"""End-to-end audit pipeline: load, train, audit, classify, report."""

import json
from pathlib import Path
from data_loader import load_german_credit, data_quality_report
from model import train_model
from fairness import run_fairness_audit
from risk_classifier import classify_risk
from generate_report import generate_report

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def run_pipeline():
    print("=" * 60)
    print("AuditAI — Responsible AI Compliance Analyzer")
    print("=" * 60)

    print("\n[1/5] Loading and preprocessing data...")
    df = load_german_credit()
    dq = data_quality_report(df)
    out = DATA_DIR / "processed"
    out.mkdir(parents=True, exist_ok=True)
    with open(out / "data_quality.json", "w") as f:
        json.dump(dq, f, indent=2)
    print(f"  {dq['rows']} rows, {dq['columns']} cols, {dq['completeness']:.1%} complete")

    print("\n[2/5] Training credit risk model...")
    result = train_model(df)
    m = result["metrics"]
    print(f"  Accuracy: {m['accuracy']:.1%}  AUC-ROC: {m['auc_roc']:.3f}  F1: {m['f1']:.3f}")

    print("\n[3/5] Running fairness audit...")
    audit = run_fairness_audit(result["df_scored"])
    print(f"  Overall fair: {audit['overall_fair']}")
    for finding in audit["risk_findings"]:
        print(f"  [{finding['severity']}] {finding['attribute']}/{finding['metric']}: {finding['value']}")

    print("\n[4/5] Classifying EU AI Act risk...")
    risk = classify_risk(audit, m)
    print(f"  Risk level: {risk['overall_risk_level']}")
    for gap in risk["compliance_assessment"]:
        print(f"  [{gap['status']}] {gap['area']}")

    print("\n[5/5] Generating audit report...")
    report = generate_report()
    print(f"  Report: {len(report)} chars written to data/processed/audit_report.md")

    # Export dashboard-ready JSON
    dashboard_data = {
        "data_quality": dq,
        "model_metrics": m,
        "fairness_audit": audit,
        "risk_classification": risk,
        "report_preview": report[:2000],
    }
    with open(out / "dashboard_data.json", "w") as f:
        json.dump(dashboard_data, f, indent=2, default=str)
    print(f"\n  Dashboard data exported to data/processed/dashboard_data.json")

    print("\n" + "=" * 60)
    print("Pipeline complete. Run the dashboard: cd dashboard && npm run dev")
    print("=" * 60)


if __name__ == "__main__":
    run_pipeline()

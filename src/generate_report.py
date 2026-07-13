"""Generate a consulting-grade audit narrative using Claude API."""

import json
import os
from pathlib import Path
from dotenv import load_dotenv

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


def build_prompt(model_metrics: dict, fairness_audit: dict, risk_report: dict, data_quality: dict) -> str:
    return f"""You are a senior AI compliance auditor at a Big Four consulting firm.
Generate a professional audit report for a credit risk assessment AI system.

## Quantitative Findings

### Model Performance
{json.dumps(model_metrics, indent=2)}

### Fairness Audit
{json.dumps(fairness_audit, indent=2)}

### EU AI Act Risk Classification
{json.dumps(risk_report, indent=2)}

### Data Quality
{json.dumps(data_quality, indent=2)}

## Report Requirements

Write a structured compliance audit report with these sections:
1. **Executive Summary** (3-4 sentences: what was audited, key finding, recommendation)
2. **System Overview** (what the model does, dataset, protected attributes analyzed)
3. **Model Performance Assessment** (accuracy, precision, recall, AUC-ROC, cross-validation stability)
4. **Fairness & Bias Findings** (for each protected attribute: SPD, DI, EOD values, whether they pass, what it means in plain language)
5. **EU AI Act Compliance Status** (risk classification, which articles apply, compliance gaps found)
6. **Data Quality Assessment** (completeness, distribution concerns, sample size adequacy)
7. **Recommendations** (prioritized: what to fix first, what to monitor, what to document)
8. **Conclusion** (overall audit verdict: compliant / conditionally compliant / non-compliant)

Write in professional consulting language. Use specific numbers from the data. Flag any finding that would concern a regulator. Be direct about risks."""


def generate_report() -> str:
    """Generate the narrative report via Claude API."""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key or "your-key-here" in api_key:
        return _generate_fallback_report()

    import anthropic
    client = anthropic.Anthropic(api_key=api_key)

    processed = DATA_DIR / "processed"
    with open(processed / "model_metrics.json") as f:
        model_metrics = json.load(f)
    with open(processed / "fairness_audit.json") as f:
        fairness_audit = json.load(f)
    with open(processed / "risk_classification.json") as f:
        risk_report = json.load(f)
    with open(processed / "data_quality.json") as f:
        data_quality = json.load(f)

    prompt = build_prompt(model_metrics, fairness_audit, risk_report, data_quality)

    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=4096,
        messages=[{"role": "user", "content": prompt}],
    )

    report_text = message.content[0].text

    with open(processed / "audit_report.md", "w") as f:
        f.write(report_text)

    report_data = {
        "report_text": report_text,
        "model_used": "claude-sonnet-4-20250514",
        "generated_from": {
            "model_metrics": model_metrics,
            "fairness_audit": fairness_audit,
            "risk_classification": risk_report,
            "data_quality": data_quality,
        },
    }
    with open(processed / "full_report.json", "w") as f:
        json.dump(report_data, f, indent=2)

    print(f"Report generated: {len(report_text)} chars")
    return report_text


def _generate_fallback_report() -> str:
    """Generate report from templates when no API key is available."""
    processed = DATA_DIR / "processed"
    with open(processed / "model_metrics.json") as f:
        m = json.load(f)
    with open(processed / "fairness_audit.json") as f:
        fa = json.load(f)
    with open(processed / "risk_classification.json") as f:
        r = json.load(f)

    findings = fa.get("risk_findings", [])
    n_high = len([f for f in findings if f["severity"] == "HIGH"])
    n_med = len([f for f in findings if f["severity"] == "MEDIUM"])

    report = f"""# AI Compliance Audit Report
## Credit Risk Assessment System

### Executive Summary

This report presents the findings of an automated compliance audit of a credit risk
classification model trained on the German Credit dataset (1,000 applicants, 20 features).
The model achieves {m['accuracy']:.1%} accuracy with an AUC-ROC of {m['auc_roc']:.3f}.
The fairness audit identified {n_high} high-severity and {n_med} medium-severity bias findings
across protected attributes (gender, age group). The system is classified as HIGH RISK
under the EU AI Act (Annex III, Section 5(b): creditworthiness assessment).

### Model Performance

| Metric | Value |
|--------|-------|
| Accuracy | {m['accuracy']:.1%} |
| Precision | {m['precision']:.3f} |
| Recall | {m['recall']:.3f} |
| F1 Score | {m['f1']:.3f} |
| AUC-ROC | {m['auc_roc']:.3f} |
| CV Mean (5-fold) | {m['cv_mean']:.3f} +/- {m['cv_std']:.3f} |

### Fairness Findings

Overall assessment: **{'FAIR' if fa['overall_fair'] else 'BIAS DETECTED'}**

"""
    for attr, data in fa.get("attribute_results", {}).items():
        report += f"#### Protected Attribute: {attr}\n\n"
        for metric_name in ["statistical_parity", "disparate_impact", "equalized_odds"]:
            md = data.get(metric_name, {})
            status = "PASS" if md.get("fair") else "FAIL"
            report += f"- **{metric_name}**: {status}\n"
        report += "\n"

    report += f"""### EU AI Act Classification

- **Risk Level**: {r['overall_risk_level']}
- **Legal Basis**: {r['system_classification']['article']}
- **Rationale**: {r['system_classification']['rationale']}

### Recommendation

{r['recommendation']}

---
*Generated by AuditAI. For a full narrative report, configure ANTHROPIC_API_KEY.*
"""

    with open(processed / "audit_report.md", "w") as f:
        f.write(report)
    report_data = {"report_text": report, "model_used": "template-fallback"}
    with open(processed / "full_report.json", "w") as f:
        json.dump(report_data, f, indent=2)

    print(f"Fallback report generated: {len(report)} chars")
    return report


if __name__ == "__main__":
    print(generate_report())

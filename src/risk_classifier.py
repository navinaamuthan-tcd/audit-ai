"""EU AI Act risk classification for the audited system."""

import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

EU_AI_ACT_CRITERIA = {
    "creditworthiness_assessment": {
        "risk_level": "HIGH",
        "article": "Annex III, Section 5(b)",
        "rationale": "AI systems used to evaluate creditworthiness or credit scoring of natural persons are classified as high-risk under the EU AI Act.",
    },
    "fundamental_rights_impact": {
        "affected_rights": [
            "Non-discrimination (Article 21, EU Charter)",
            "Access to financial services",
            "Data protection (GDPR Article 22 - automated decision-making)",
        ],
    },
    "transparency_obligations": [
        "Users must be informed they are subject to an AI system (Article 52)",
        "Meaningful information about the logic involved must be accessible",
        "Right to obtain human intervention and contest the decision",
    ],
    "required_documentation": [
        "Technical documentation describing the system (Article 11)",
        "Record-keeping of decisions for traceability (Article 12)",
        "Accuracy, robustness, and cybersecurity measures (Article 15)",
        "Human oversight mechanisms (Article 14)",
        "Bias monitoring and data governance (Article 10)",
    ],
}


def classify_risk(fairness_audit: dict, model_metrics: dict) -> dict:
    """Classify the AI system under EU AI Act risk categories."""
    findings = fairness_audit.get("risk_findings", [])
    overall_fair = fairness_audit.get("overall_fair", True)

    high_severity = [f for f in findings if f["severity"] == "HIGH"]
    medium_severity = [f for f in findings if f["severity"] == "MEDIUM"]

    if model_metrics.get("accuracy", 0) < 0.7:
        accuracy_concern = "Model accuracy below 70% raises Article 15 robustness concerns."
    else:
        accuracy_concern = None

    compliance_gaps = []
    if not overall_fair:
        compliance_gaps.append({
            "area": "Bias & Fairness (Article 10)",
            "status": "NON-COMPLIANT",
            "detail": f"{len(high_severity)} high-severity and {len(medium_severity)} medium-severity bias findings detected.",
        })
    else:
        compliance_gaps.append({
            "area": "Bias & Fairness (Article 10)",
            "status": "COMPLIANT",
            "detail": "All fairness metrics within acceptable thresholds.",
        })

    compliance_gaps.append({
        "area": "Transparency (Article 52)",
        "status": "PARTIAL",
        "detail": "Model provides probability scores but lacks natural-language explanations for individual decisions.",
    })

    compliance_gaps.append({
        "area": "Human Oversight (Article 14)",
        "status": "RECOMMENDATION",
        "detail": "Recommend human-in-the-loop review for decisions above the 75th percentile risk score.",
    })

    if accuracy_concern:
        compliance_gaps.append({
            "area": "Robustness (Article 15)",
            "status": "WARNING",
            "detail": accuracy_concern,
        })

    risk_report = {
        "system_classification": EU_AI_ACT_CRITERIA["creditworthiness_assessment"],
        "fundamental_rights": EU_AI_ACT_CRITERIA["fundamental_rights_impact"],
        "transparency_obligations": EU_AI_ACT_CRITERIA["transparency_obligations"],
        "required_documentation": EU_AI_ACT_CRITERIA["required_documentation"],
        "compliance_assessment": compliance_gaps,
        "overall_risk_level": "HIGH",
        "recommendation": _generate_recommendation(compliance_gaps, overall_fair),
    }

    out = DATA_DIR / "processed"
    out.mkdir(parents=True, exist_ok=True)
    with open(out / "risk_classification.json", "w") as f:
        json.dump(risk_report, f, indent=2)

    return risk_report


def _generate_recommendation(gaps: list, overall_fair: bool) -> str:
    non_compliant = [g for g in gaps if g["status"] == "NON-COMPLIANT"]
    if non_compliant:
        return (
            "REMEDIATION REQUIRED: The system has identified bias in protected attributes "
            "that violates EU AI Act Article 10 data governance requirements. "
            "Deploy bias mitigation (resampling, threshold adjustment, or adversarial debiasing) "
            "before production use. Re-audit after mitigation."
        )
    return (
        "CONDITIONAL APPROVAL: Fairness metrics are within thresholds. "
        "Implement recommended transparency and human oversight measures "
        "before full production deployment. Schedule quarterly re-audits."
    )


if __name__ == "__main__":
    out = DATA_DIR / "processed"
    with open(out / "fairness_audit.json") as f:
        fairness = json.load(f)
    with open(out / "model_metrics.json") as f:
        metrics = json.load(f)
    report = classify_risk(fairness, metrics)
    print(f"Risk level: {report['overall_risk_level']}")
    for gap in report["compliance_assessment"]:
        print(f"  [{gap['status']}] {gap['area']}: {gap['detail'][:80]}...")

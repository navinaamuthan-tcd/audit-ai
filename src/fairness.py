"""Bias and fairness analysis across protected attributes."""

import json
import numpy as np
import pandas as pd
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

PROTECTED_ATTRS = ["gender", "age_group"]


def statistical_parity_difference(y_pred: np.ndarray, group: np.ndarray) -> dict:
    """SPD: difference in positive prediction rates between groups."""
    groups = np.unique(group)
    rates = {}
    for g in groups:
        mask = group == g
        rates[str(g)] = float(y_pred[mask].mean()) if mask.sum() > 0 else 0.0

    if len(rates) < 2:
        return {"rates": rates, "spd": 0.0, "fair": True}

    values = list(rates.values())
    spd = max(values) - min(values)
    return {"rates": rates, "spd": round(spd, 4), "fair": spd < 0.1}


def disparate_impact(y_pred: np.ndarray, group: np.ndarray) -> dict:
    """DI: ratio of positive rates (unprivileged/privileged). Fair if 0.8-1.25."""
    groups = np.unique(group)
    rates = {}
    for g in groups:
        mask = group == g
        rates[str(g)] = float(y_pred[mask].mean()) if mask.sum() > 0 else 0.0

    values = [v for v in rates.values() if v > 0]
    if len(values) < 2:
        return {"rates": rates, "di": 1.0, "fair": True}

    di = min(values) / max(values)
    return {"rates": rates, "di": round(di, 4), "fair": 0.8 <= di <= 1.25}


def equalized_odds_difference(y_true: np.ndarray, y_pred: np.ndarray, group: np.ndarray) -> dict:
    """EOD: max difference in TPR and FPR across groups."""
    groups = np.unique(group)
    tpr, fpr = {}, {}

    for g in groups:
        mask = group == g
        yt, yp = y_true[mask], y_pred[mask]
        pos = yt == 1
        neg = yt == 0
        tpr[str(g)] = float(yp[pos].mean()) if pos.sum() > 0 else 0.0
        fpr[str(g)] = float(yp[neg].mean()) if neg.sum() > 0 else 0.0

    tpr_vals = list(tpr.values())
    fpr_vals = list(fpr.values())
    eod = max(max(tpr_vals) - min(tpr_vals), max(fpr_vals) - min(fpr_vals))

    return {
        "tpr": {k: round(v, 4) for k, v in tpr.items()},
        "fpr": {k: round(v, 4) for k, v in fpr.items()},
        "eod": round(eod, 4),
        "fair": eod < 0.1,
    }


def run_fairness_audit(df: pd.DataFrame) -> dict:
    """Run full fairness audit across all protected attributes."""
    y_true = df["target"].values
    y_pred = df["prediction"].values
    results = {}

    for attr in PROTECTED_ATTRS:
        if attr not in df.columns:
            continue
        group = df[attr].values
        results[attr] = {
            "statistical_parity": statistical_parity_difference(y_pred, group),
            "disparate_impact": disparate_impact(y_pred, group),
            "equalized_odds": equalized_odds_difference(y_true, y_pred, group),
            "group_sizes": df[attr].value_counts().to_dict(),
        }

    overall_fair = all(
        results[a][m]["fair"]
        for a in results
        for m in ["statistical_parity", "disparate_impact", "equalized_odds"]
    )

    audit = {
        "protected_attributes": list(results.keys()),
        "attribute_results": results,
        "overall_fair": overall_fair,
        "risk_findings": _summarize_findings(results),
    }

    out = DATA_DIR / "processed"
    out.mkdir(parents=True, exist_ok=True)
    with open(out / "fairness_audit.json", "w") as f:
        json.dump(audit, f, indent=2, default=str)

    return audit


def _summarize_findings(results: dict) -> list[dict]:
    """Extract actionable findings from the audit."""
    findings = []
    for attr, metrics in results.items():
        for metric_name, metric_data in metrics.items():
            if metric_name == "group_sizes":
                continue
            if not metric_data.get("fair", True):
                findings.append({
                    "attribute": attr,
                    "metric": metric_name,
                    "value": metric_data.get("spd") or metric_data.get("di") or metric_data.get("eod"),
                    "threshold": "0.1 (SPD/EOD)" if metric_name != "disparate_impact" else "0.8-1.25 (DI)",
                    "severity": "HIGH" if metric_name == "disparate_impact" else "MEDIUM",
                })
    return findings


if __name__ == "__main__":
    from data_loader import load_german_credit
    from model import train_model
    df = load_german_credit()
    result = train_model(df)
    audit = run_fairness_audit(result["df_scored"])
    print(f"Overall fair: {audit['overall_fair']}")
    for f in audit["risk_findings"]:
        print(f"  [{f['severity']}] {f['attribute']}/{f['metric']}: {f['value']} (threshold: {f['threshold']})")

"""Data ingestion and preprocessing for the German Credit Risk dataset."""

import pandas as pd
import numpy as np
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def load_german_credit() -> pd.DataFrame:
    """Load and preprocess the German Credit dataset from UCI."""
    processed = DATA_DIR / "processed" / "german_credit.csv"
    if processed.exists():
        return pd.read_csv(processed)

    columns = [
        "checking_status", "duration", "credit_history", "purpose", "credit_amount",
        "savings_status", "employment", "installment_rate", "personal_status",
        "other_parties", "residence_since", "property_magnitude", "age",
        "other_payment_plans", "housing", "existing_credits", "job",
        "num_dependents", "own_telephone", "foreign_worker",
    ]
    try:
        from ucimlrepo import fetch_ucirepo
        dataset = fetch_ucirepo(id=144)
        df = dataset.data.features.copy()
        df.columns = columns
        df["target"] = dataset.data.targets.iloc[:, 0]
    except Exception:
        url = "https://archive.ics.uci.edu/ml/machine-learning-databases/statlog/german/german.data"
        all_cols = columns + ["target"]
        df = pd.read_csv(url, sep=" ", header=None, names=all_cols)

    df["target"] = df["target"].map({1: 1, 2: 0}) if df["target"].max() <= 2 else df["target"]
    df["age_group"] = pd.cut(df["age"], bins=[0, 25, 35, 45, 100], labels=["18-25", "26-35", "36-45", "46+"])
    df["gender"] = df["personal_status"].apply(_extract_gender)

    processed.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(processed, index=False)
    return df


def _extract_gender(status: str) -> str:
    male_codes = {"A91", "A93", "A94"}
    return "male" if status in male_codes else "female"


def data_quality_report(df: pd.DataFrame) -> dict:
    """Generate data quality metrics."""
    n_rows, n_cols = df.shape
    missing = df.isnull().sum().sum()
    completeness = 1 - (missing / (n_rows * n_cols))
    duplicates = df.duplicated().sum()
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    skew = df[numeric_cols].skew().to_dict() if len(numeric_cols) > 0 else {}

    return {
        "rows": n_rows,
        "columns": n_cols,
        "completeness": round(completeness, 4),
        "missing_cells": int(missing),
        "duplicate_rows": int(duplicates),
        "numeric_skew": {k: round(v, 3) for k, v in skew.items()},
        "column_types": df.dtypes.astype(str).to_dict(),
    }


if __name__ == "__main__":
    df = load_german_credit()
    print(f"Loaded {len(df)} rows, {len(df.columns)} columns")
    report = data_quality_report(df)
    print(f"Completeness: {report['completeness']:.1%}")
    print(f"Missing cells: {report['missing_cells']}")
    print(f"Duplicates: {report['duplicate_rows']}")

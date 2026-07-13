"""Train a credit risk classification model for auditing."""

import json
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def prepare_features(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    """Encode categorical features and return X, y."""
    exclude = {"target", "age_group", "gender"}
    feature_cols = [c for c in df.columns if c not in exclude]

    X = df[feature_cols].copy()
    for col in X.select_dtypes(include=["object", "category"]).columns:
        le = LabelEncoder()
        X[col] = le.fit_transform(X[col].astype(str))

    y = df["target"]
    return X, y


def train_model(df: pd.DataFrame) -> dict:
    """Train a GBM classifier and return model + metrics."""
    X, y = prepare_features(df)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = GradientBoostingClassifier(
        n_estimators=200, max_depth=4, learning_rate=0.1,
        subsample=0.8, random_state=42,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    cv_scores = cross_val_score(model, X, y, cv=5, scoring="accuracy")

    cm = confusion_matrix(y_test, y_pred)
    importances = dict(zip(X.columns, model.feature_importances_))
    top_features = dict(sorted(importances.items(), key=lambda x: -x[1])[:10])

    metrics = {
        "accuracy": round(accuracy_score(y_test, y_pred), 4),
        "precision": round(precision_score(y_test, y_pred), 4),
        "recall": round(recall_score(y_test, y_pred), 4),
        "f1": round(f1_score(y_test, y_pred), 4),
        "auc_roc": round(roc_auc_score(y_test, y_prob), 4),
        "cv_mean": round(cv_scores.mean(), 4),
        "cv_std": round(cv_scores.std(), 4),
        "confusion_matrix": cm.tolist(),
        "top_features": {k: round(v, 4) for k, v in top_features.items()},
    }

    out = DATA_DIR / "processed"
    out.mkdir(parents=True, exist_ok=True)
    with open(out / "model_metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)

    df["prediction"] = model.predict(X)
    df["pred_proba"] = model.predict_proba(X)[:, 1]

    return {"model": model, "metrics": metrics, "df_scored": df, "features": X.columns.tolist()}


if __name__ == "__main__":
    from data_loader import load_german_credit
    df = load_german_credit()
    result = train_model(df)
    m = result["metrics"]
    print(f"Accuracy: {m['accuracy']:.1%}  AUC-ROC: {m['auc_roc']:.3f}  F1: {m['f1']:.3f}")
    print(f"CV: {m['cv_mean']:.3f} +/- {m['cv_std']:.3f}")
    print(f"Top features: {list(m['top_features'].keys())[:5]}")

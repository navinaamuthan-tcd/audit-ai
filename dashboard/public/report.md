# AI Compliance Audit Report
*Credit Risk Assessment System — Independent Algorithm Assurance Review*

## Metadata
Engagement scope: Credit risk assessment AI system
Framework applied: EU AI Act (Regulation (EU) 2024/1689)
Dataset: German Credit dataset (1,000 applicants, 20 features)
Audit date: 13 July 2026

## 1. Executive Summary
The credit risk assessment AI system was audited for compliance with the EU AI Act. The headline finding is a disparate impact ratio of 0.727 for age group, which falls below the 0.80 four-fifths threshold, indicating potential bias against younger applicants. The system is classified as high-risk under the EU AI Act (Annex III, Section 5(b)). The overall verdict is that the system is NOT READY FOR PRODUCTION DEPLOYMENT — remediation is required. **Overall audit opinion: The system requires significant remediation to address bias and compliance issues before deployment.**

## 2. Engagement Scope & Methodology
The audit followed a five-stage pipeline: (1) data quality profiling, (2) model training and validation, (3) quantitative fairness testing (statistical parity difference, disparate impact ratio, equalized odds difference), (4) EU AI Act risk classification, and (5) reporting. The thresholds used for fairness testing were SPD/EOD < 0.10 and DI within 0.80-1.25.

## 3. System Overview
The model is a gradient boosting classifier used for binary credit risk classification. The dataset consists of 1,000 German credit applicants with 20 features. The protected attributes examined were gender and age group.

## 4. Model Performance Assessment
| Metric | Value | Benchmark | Assessment |
| --- | --- | --- | --- |
| Accuracy | 0.755 | 0.70-0.80 | Adequate |
| Precision | 0.8138 | 0.80-0.90 | Strong |
| Recall | 0.8429 | 0.80-0.90 | Strong |
| F1 | 0.8281 | 0.80-0.90 | Strong |
| AUC-ROC | 0.7696 | 0.70-0.80 | Adequate |
The model's cross-validation stability is acceptable, with a CV mean of 0.753 and a CV standard deviation of 0.0211. However, the confusion matrix reveals 27 false positives (bad credit approved), which may have significant business and regulatory implications for lenders.

## 5. Fairness & Bias Findings
### Gender
| Metric | Value | Threshold | Pass/Fail |
| --- | --- | --- | --- |
| SPD | 0.0928 | < 0.10 | Pass |
| DI | 0.8736 | 0.80-1.25 | Pass |
| EOD | 0.0457 | < 0.10 | Pass |
The model passes all fairness tests for gender, but there is a residual gap in approval rates between female (64.2%) and male (73.5%) applicants, which is worth monitoring.
### Age Group
| Metric | Value | Threshold | Pass/Fail |
| --- | --- | --- | --- |
| SPD | 0.211 | < 0.10 | Fail |
| DI | 0.727 | 0.80-1.25 | Fail |
| EOD | 0.0739 | < 0.10 | Pass |
The model fails the statistical parity difference and disparate impact ratio tests for age group, indicating potential bias against younger applicants. The approval rate for applicants aged 18-25 is 56.3%, compared to 77.4% for those aged 46+. The disparate impact ratio of 0.727 falls below the 0.80 four-fifths threshold, which is a significant concern. Age is the model's 4th most important feature (10.6% importance), which suggests that the bias is learned directly, not incidentally.
Finding F-1: Age-based disparate impact (DI = 0.727) - Severity: HIGH
Finding F-2: Age-based statistical parity difference (SPD = 0.211) - Severity: MEDIUM

## 6. EU AI Act Compliance Status
The system is classified as high-risk under the EU AI Act (Annex III, Section 5(b)). The compliance status is as follows:
| Article | Status | Detail |
| --- | --- | --- |
| Article 10 (Data Governance/Bias) | NON-COMPLIANT | 1 high-severity and 1 medium-severity bias findings detected |
| Article 52 (Transparency) | PARTIAL | Model provides probability scores but lacks natural-language explanations for individual decisions |
| Article 14 (Human Oversight) | RECOMMENDATION | Human-in-the-loop review recommended for decisions above the 75th percentile risk score |
The system interacts with GDPR Article 22 (automated decision-making) and affects fundamental rights under EU Charter Article 21 (non-discrimination).

## 7. Data Quality Assessment
The dataset has 100% completeness, no duplicates, and no missing values. However, there are concerns about:
* Right-skewed credit amount (skew = 1.95)
* Age skew (1.02)
* Class imbalance in the target (70/30)
* Group size imbalance (18-25 cohort only 190 of 1,000), which may affect the statistical power of fairness estimates

## 8. Recommendations
| Priority | Recommendation | EU AI Act Reference | Suggested Timeline |
| --- | --- | --- | --- |
| P1 | Implement bias mitigation for age (reweighing, threshold adjustment, or adversarial debiasing) and re-audit | Article 10 | Immediate |
| P1 | Develop human-in-the-loop review for decisions above the 75th percentile risk score | Article 14 | Short-term (6-8 weeks) |
| P2 | Provide natural-language explanations for individual decisions (e.g., SHAP-based reason codes) | Article 52 | Medium-term (3-6 months) |
| P3 | Establish quarterly monitoring and reporting for bias and fairness | Article 10 | Long-term (6-12 months) |
| P3 | Develop technical documentation per Article 11 and record-keeping per Article 12 | Articles 11 and 12 | Long-term (6-12 months) |

## 9. Conclusion & Audit Opinion
The credit risk assessment AI system is CONDITIONALLY NON-COMPLIANT with the EU AI Act. The system may not be deployed in its current state in the EU. To pass a follow-up audit, the system must demonstrate significant remediation of bias and compliance issues, including implementation of bias mitigation measures and development of human-in-the-loop review processes.

*_This report is an automated assurance artifact generated by AuditAI and should be reviewed by qualified legal counsel before reliance._*
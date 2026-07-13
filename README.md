# AuditAI — Responsible AI Compliance Analyzer

A data science project demonstrating AI model auditing for bias, fairness, and EU AI Act compliance. Built with Python, scikit-learn, and Claude API, with an interactive Next.js dashboard for consulting-grade presentation.

## Problem

Organizations deploying AI systems face increasing regulatory pressure under the EU AI Act to demonstrate fairness, transparency, and accountability. Most compliance audits are manual, expensive, and inconsistent. AuditAI automates the technical audit layer: it takes a trained ML model and its dataset, runs bias and fairness analysis across protected attributes, and generates a structured compliance report using LLM-powered narrative intelligence.

## Architecture

```
Raw Data → Preprocessing → Model Training → Fairness Audit Engine
                                                    ↓
                                        Bias Metrics (SPD, DI, EOD)
                                        Data Quality Scores
                                        Risk Classification (EU AI Act)
                                                    ↓
                                        Claude API → Narrative Report
                                                    ↓
                                        Next.js Dashboard (interactive)
```

## Key Features

- **Bias & Fairness Analysis**: Statistical Parity Difference, Disparate Impact, Equalized Odds Difference across protected attributes (age, gender, nationality)
- **EU AI Act Risk Classification**: Automated risk-level assignment based on use case and impact assessment
- **Data Quality Scoring**: Completeness, consistency, and distribution analysis
- **LLM-Powered Audit Reports**: Claude API generates consulting-grade compliance narratives from quantitative findings
- **Interactive Dashboard**: Next.js frontend with real-time metric visualization and drill-down

## Dataset

[German Credit Risk Dataset](https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data) — a classic benchmark in fair ML research. 1,000 loan applicants with 20 attributes including age, gender, employment, and credit history, labeled as good/bad credit risk. Used by regulators and researchers globally to study algorithmic fairness in financial decision-making.

## Tech Stack

**Data Science**: Python, Pandas, NumPy, scikit-learn, scipy, matplotlib, seaborn
**LLM Integration**: Anthropic Claude API (claude-sonnet-4-20250514)
**Dashboard**: Next.js 14, TypeScript, Tailwind CSS, Recharts
**Infrastructure**: Git, pip, Node.js

## Setup

### Python backend
```bash
pip install -r requirements.txt
python src/pipeline.py          # runs full audit pipeline
python src/generate_report.py   # generates LLM narrative (needs ANTHROPIC_API_KEY in .env)
```

### Dashboard
```bash
cd dashboard
npm install
npm run dev
```

### Environment
```bash
cp .env.example .env
# Add your Anthropic API key
```

## Project Structure

```
audit-ai/
├── README.md
├── requirements.txt
├── .env.example
├── data/                    # raw + processed datasets
├── src/
│   ├── pipeline.py          # end-to-end audit pipeline
│   ├── data_loader.py       # data ingestion and preprocessing
│   ├── model.py             # credit risk model training
│   ├── fairness.py          # bias and fairness metrics
│   ├── risk_classifier.py   # EU AI Act risk classification
│   └── generate_report.py   # Claude API report generation
├── notebooks/
│   └── analysis.ipynb       # exploratory analysis and findings
├── dashboard/               # Next.js interactive frontend
│   ├── app/
│   └── components/
└── tests/
```

## Author

**Navina Ganapathy Amuthan**
MSc Computer Science (Intelligent Systems), Trinity College Dublin — Distinction
Dissertation: AI-ethics compliance framework for financial AI (EU AI Act, GDPR)

[LinkedIn](https://linkedin.com/in/navinagamuthan) · [Portfolio](https://navinaamuthan.vercel.app) · [GitHub](https://github.com/navinaamuthan)

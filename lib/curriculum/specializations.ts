import type { Specialization } from "./types";

export const SPECIALIZATIONS: Specialization[] = [
  {
    id: "backend",
    title: "Python Backend Developer",
    summary:
      "Build APIs and services that power web and mobile apps. You already learned the core: FastAPI, SQL, auth, and testing.",
    roles: ["Junior Backend Developer", "Python Developer", "API Developer"],
    coreLessons: ["l7-3", "l8-3", "l9-2"],
    projectId: "c-task-platform",
    nextSteps: [
      "Learn SQLAlchemy or Django ORM and Alembic migrations.",
      "Add caching with Redis, background jobs (Celery/RQ), and Docker basics.",
      "Deploy a capstone API and write a design note about scaling it.",
    ],
    tools: ["FastAPI", "Django", "PostgreSQL", "Redis", "Docker", "pytest"],
  },
  {
    id: "automation",
    title: "Python Automation Developer",
    summary:
      "Eliminate repetitive work: file processing, reports, API integrations, and scheduled jobs.",
    roles: ["Automation Developer", "Python Scripting Engineer", "Operations Engineer"],
    coreLessons: ["l5-2", "l5-5", "l10-2"],
    projectId: "c-file-automation",
    nextSteps: [
      "Automate a real workflow you know (renaming files, merging spreadsheets, email reports).",
      "Learn scheduling with cron/Task Scheduler and orchestration with Airflow basics.",
      "Add logging, retries, and idempotency so runs are safe to repeat.",
    ],
    tools: ["pathlib", "shutil", "subprocess", "requests", "openpyxl", "schedule"],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    summary:
      "Turn data into answers: clean datasets, compute statistics, and build clear charts and reports.",
    roles: ["Junior Data Analyst", "Reporting Analyst", "Business Intelligence Analyst"],
    coreLessons: ["l7-3", "l10-2", "l12-1"],
    projectId: "c-data-analysis",
    nextSteps: [
      "Practise Pandas daily on public datasets (open data portals, Kaggle).",
      "Learn statistics basics: distributions, correlation, sampling, and misleading charts.",
      "Build 2–3 analysis reports with SQL + Pandas + charts.",
    ],
    tools: ["pandas", "NumPy", "Matplotlib", "Seaborn", "SQL", "Jupyter"],
  },
  {
    id: "data-engineer",
    title: "Data Engineer",
    summary:
      "Design pipelines that move and transform data reliably from sources to warehouses.",
    roles: ["Junior Data Engineer", "Analytics Engineer", "ETL Developer"],
    coreLessons: ["l7-3", "l9-2", "l10-1"],
    projectId: "c-scrape-pipeline",
    nextSteps: [
      "Learn SQL deeply (window functions, indexes) and a warehouse (PostgreSQL, BigQuery).",
      "Build an end-to-end pipeline: extract, validate, load, schedule, monitor.",
      "Learn orchestration basics (Airflow/Dagster) and cloud storage.",
    ],
    tools: ["SQL", "pandas", "polars", "Airflow", "PostgreSQL", "Docker"],
  },
  {
    id: "ml-foundations",
    title: "Machine Learning Foundations",
    summary:
      "Use Python for data and predictive models. Start with maths and evaluation before fancy models.",
    roles: ["Junior ML Engineer", "Data Scientist (entry)", "ML Assistant"],
    coreLessons: ["l10-1", "l10-2", "l9-1"],
    projectId: "c-data-analysis",
    nextSteps: [
      "Learn NumPy, statistics, and linear algebra basics.",
      "Study scikit-learn: train/test splits, baseline models, metrics, overfitting.",
      "Complete one end-to-end ML project with honest evaluation and a model card.",
    ],
    tools: ["NumPy", "pandas", "scikit-learn", "Matplotlib", "Jupyter"],
  },
  {
    id: "qa-automation",
    title: "QA Automation Engineer",
    summary:
      "Break software on purpose, then automate the proof that it works. Testing is a strength for you already.",
    roles: ["QA Automation Engineer", "SDET (entry)", "Test Engineer"],
    coreLessons: ["l8-3", "l9-1", "l9-2"],
    projectId: "c-rest-auth",
    nextSteps: [
      "Master pytest fixtures, parametrisation, and API tests with TestClient/requests.",
      "Learn Playwright or Selenium for browser automation basics.",
      "Wire tests into CI and write clear bug reports with reproduction steps.",
    ],
    tools: ["pytest", "requests", "Playwright", "GitHub Actions", "Postman"],
  },
];

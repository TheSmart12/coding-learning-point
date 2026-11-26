// CLP original project-validated data engineering roadmaps.
import type { CareerRoadmap } from "./career-roadmaps";
export const DATA_ENGINEERING_ROADMAPS: CareerRoadmap[] = [
  {
    "id": "data-engineer-2026",
    "title": "Data Engineer Roadmap 2026: SQL to Production",
    "role": "Data Engineering",
    "level": "Beginner → Job-ready",
    "summary": "Build and test a real batch pipeline before moving to Spark, orchestration and cloud.",
    "linkedCourse": "data-engineering-foundations",
    "source": "https://roadmap.sh/data-engineer",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "1. SQL, Python and modeling",
        "learn": "Row grain, joins, aggregations, windows, file parsing, Decimal and data contracts.",
        "build": "Write a local CSV-to-SQLite pipeline and reproduce the output with unit tests.",
        "done": "Correctly handle duplicate IDs, malformed CSV rows and idempotent reruns."
      },
      {
        "title": "2. Reproducible batch ETL",
        "learn": "Raw/validated/mart layers, rejected row accounting, checksum and atomic commit.",
        "build": "Turn raw order updates into daily region totals with an audit-friendly error report.",
        "done": "Input reconciles into valid/invalid and unique/superseded; rerun does not double-count."
      },
      {
        "title": "3. Distributed processing",
        "learn": "Spark DataFrames, lazy actions, shuffle, skew, window deduplication and Parquet.",
        "build": "Port the same transformation to local PySpark and inspect explain() and shuffle metrics.",
        "done": "Result agrees with Python/SQL baseline on the same fixture."
      },
      {
        "title": "4. Orchestration and analytics engineering",
        "learn": "Airflow DAGs, retries/backfill, dbt ref/incremental/tests, freshness alerts.",
        "build": "Create a three-stage DAG and dbt models with unique, not-null and domain tests.",
        "done": "Deliberate bad inputs fail publish; corrected backfill yields unchanged final rows."
      },
      {
        "title": "5. Production portfolio",
        "learn": "Object storage IAM, warehouse partition pruning, lakehouse formats, lineage and runbooks.",
        "build": "Publish a public original repo with setup, diagrams, measurable tests, cost assumptions and a screen-recorded explanation.",
        "done": "A reviewer can run locally without API keys and reproduce expected checks."
      }
    ]
  },
  {
    "id": "data-streaming-engineer",
    "title": "Streaming Data Engineer: Kafka, CDC & Event Time",
    "role": "Data Engineering",
    "level": "Intermediate → Advanced",
    "summary": "Master state, replay, late data and sink idempotency before choosing managed streaming infrastructure.",
    "linkedCourse": "kafka-cdc-streaming",
    "source": "https://kafka.apache.org/documentation/",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "1. Event contracts and keys",
        "learn": "Partition-local ordering, producer keys, tombstones, schema compatibility and event timestamps.",
        "build": "Write a JSON event schema for orders and event versioning.",
        "done": "Contract covers insert, update, delete, duplicate and out-of-order messages."
      },
      {
        "title": "2. Consumer correctness",
        "learn": "Offsets, consumer groups, rebalances, retry windows and idempotent sinks.",
        "build": "Build an in-memory replay-safe consumer and duplicate-delivery tests.",
        "done": "Crash/replay scenario produces identical current-state table."
      },
      {
        "title": "3. Event-time behavior",
        "learn": "Watermarks, late events, windows, allowed lateness and state store growth.",
        "build": "Run tiny ordered/out-of-order test events and explain a windowed aggregate.",
        "done": "Reject or route too-late data with a documented recovery policy."
      },
      {
        "title": "4. Streaming lakehouse",
        "learn": "CDC merge/upsert, Iceberg table snapshots, checkpoint safety and batch/stream parity.",
        "build": "Merge an initial snapshot and follow-up events into one current-state relation.",
        "done": "Deletes remain deleted and duplicate snapshot/stream boundaries do not multiply records."
      },
      {
        "title": "5. Operate and communicate",
        "learn": "Lag, error budget, DLQ privacy, backpressure, replay and recovery drills.",
        "build": "Create a runbook for consumer outages and backfills with measurable alert thresholds.",
        "done": "Restore from last good state and explain tradeoffs without invented benchmark claims."
      }
    ]
  },
  {
    "id": "analytics-engineer-dbt",
    "title": "Analytics Engineer: dbt & Trusted Data Models",
    "role": "Data Engineering",
    "level": "Beginner → Intermediate",
    "summary": "Go from raw business events to well-tested dimensional marts and explain each stakeholder metric.",
    "linkedCourse": "dbt-transformation-testing",
    "source": "https://docs.getdbt.com/docs/build/incremental-models-overview",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "1. Business grain and metrics",
        "learn": "Facts, dimensions, primary/foreign keys and metric contracts.",
        "build": "Document a daily orders revenue metric and line-item join safety.",
        "done": "No duplicated order-level totals in a one-to-many join."
      },
      {
        "title": "2. Staging and models",
        "learn": "SQL cleanup, source declarations, refs and DAG lineage.",
        "build": "Write stg_orders and fact_orders models with reproducible sample data.",
        "done": "Every model has grain, source, documented columns and stable keys."
      },
      {
        "title": "3. Incremental loading",
        "learn": "is_incremental(), unique_key, overlaps, schema changes and adapter-specific merge.",
        "build": "Add late-arrival test fixtures that correct orders from two days ago.",
        "done": "An incremental rerun matches a full refresh on the known fixtures."
      },
      {
        "title": "4. Data tests and history",
        "learn": "unique, not_null, relationships, accepted_values, sources freshness and SCD2 snapshots.",
        "build": "Add deliberately failing tests and a customer segment change history.",
        "done": "Bad inputs fail tests; history has non-overlapping validity intervals."
      },
      {
        "title": "5. Publishing and maintenance",
        "learn": "Documentation, CI, peer review, warehouse costs and consumer communication.",
        "build": "Deliver a small analytics repo with dbt docs, tests, clear README and rollback steps.",
        "done": "Another engineer can reproduce results and interpret metrics without guessing."
      }
    ]
  }
];

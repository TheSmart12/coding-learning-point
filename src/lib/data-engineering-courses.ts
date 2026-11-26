// CodingLearningPoint original Data Engineering learning units, 2026.
// Independent reference URLs; code walkthroughs never claim remote execution.
import type { LearningCourse } from "./career-courses";
export const DATA_ENGINEERING_COURSES: LearningCourse[] = [
  {
    "id": "data-engineering-foundations",
    "title": "Data Engineering Foundations: Reliable Pipelines",
    "track": "DATA",
    "level": "Beginner",
    "why": "Understand the business problem, data contract, batch/stream tradeoffs and correct pipeline grain before choosing a cloud service.",
    "source": "https://docs.aws.amazon.com/prescriptive-guidance/latest/modern-data-centric-use-cases/data-engineering-principles.html",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Define the grain and source-of-truth",
        "concept": "A pipeline should start with a question: what does one row represent? A payment event is not the same as a customer or an order. Document identifiers, event time, amount units, timezone, ownership, null rules and deletion behavior in a data contract. Without a stable grain, downstream joins can multiply revenue and make a dashboard misleading.",
        "example": "const rows=[{orderId:\"o1\",lineId:1,amount:120},{orderId:\"o1\",lineId:2,amount:30}];\nconsole.log(rows.length, rows.reduce((s,r)=>s+r.amount,0));",
        "walkthrough": "Two rows describe two order line items, not two completed orders. Counting rows gives 2; summing amount gives 150. To count distinct orders, use unique orderId (1).",
        "exercise": "Write a contract for an order-line event with grain, primary key, timestamp, amount and deletion rules.",
        "solutionHint": "Choose (orderId,lineId) as a composite key and document currency as a separate field."
      },
      {
        "title": "Batch versus stream: choose by latency budget",
        "concept": "Batch jobs process bounded collections on a schedule. Streaming systems process an ongoing flow and must define event time, handling for late records, offsets and recovery. Streaming adds operational costs and does not become necessary just because records arrive continually. Choose based on freshness needs and recovery goals, not marketing terms.",
        "example": "const arrival=[1,3,7,8];\nconst hourlyBatches=[arrival.filter(t=>t<5),arrival.filter(t=>t>=5)];\nconsole.log(hourlyBatches);",
        "walkthrough": "For an illustrative five-unit cutoff, the first batch includes 1 and 3; the second 7 and 8. A stream would emit each record incrementally but needs state/retry semantics.",
        "exercise": "Create an architecture decision record comparing daily ingestion, 5-minute batches and event streaming for fraud alerts.",
        "solutionHint": "Specify freshness SLO, data volume, operating cost and replay requirements in the tradeoff."
      },
      {
        "title": "Pipeline failure modes and contracts",
        "concept": "End-to-end reliability requires validation at ingestion, immutable raw retention where permitted, transformation checks, publish-on-success and observable failures. A successful scheduler run does not mean the data is complete. Track source arrival time, row counts, schema versions, failure reason and destination freshness; do not expose sensitive records in logs.",
        "example": "const expected=200,actual=197;\nconsole.log({complete:expected===actual,missing:expected-actual});",
        "walkthrough": "The expected source count is 200 while the processed count is 197. Pipeline completion must be marked incomplete pending investigation. Numbers here are illustrative training inputs, not platform metrics.",
        "exercise": "Define three alerts for a daily transactions pipeline, with severity and runbook action.",
        "solutionHint": "Monitor input-to-output counts, last successful publish and source-to-target reconciliation."
      }
    ],
    "quiz": [
      {
        "question": "What must the data contract specify first?",
        "options": [
          "Logo color",
          "Row grain and identifiers",
          "Cloud price",
          "Dashboard font"
        ],
        "correct": 1,
        "explanation": "Without a grain, joins and row counts can double-count entities."
      },
      {
        "question": "When can a daily batch be the better choice?",
        "options": [
          "When freshness of 24h is acceptable",
          "Only for images",
          "Always worse than Kafka",
          "When zero failures matter"
        ],
        "correct": 0,
        "explanation": "Latency requirements determine whether streaming complexity adds value."
      },
      {
        "question": "A DAG reports success but rows are missing. What next?",
        "options": [
          "Trust the DAG",
          "Hide alert",
          "Run reconciliation checks",
          "Rename the table"
        ],
        "correct": 2,
        "explanation": "Execution success and correctness are separate conditions."
      }
    ]
  },
  {
    "id": "python-etl-engineering",
    "title": "Python ETL: CSV, JSON, Validation & Idempotency",
    "track": "DATA",
    "level": "Beginner → Intermediate",
    "why": "Create local, reproducible transformations using only Python, CSV/JSON and explicit error handling before scaling to distributed processing.",
    "source": "https://docs.python.org/3/library/csv.html",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Parse records safely: csv.DictReader",
        "concept": "Naively splitting on commas breaks quoted fields and empty values. Use Python csv with DictReader for real CSV rules. Validate required columns and reject malformed numeric values explicitly rather than silently replacing them with zero; preserve source row numbers for error reports.",
        "example": "import csv, io\nsrc=io.StringIO(\"id,city,amount\\na1,\\\"Delhi, NCR\\\",12.50\\n\")\nrows=list(csv.DictReader(src))\nprint(rows[0][\"city\"])",
        "walkthrough": "DictReader reads the quoted city as one cell: Delhi, NCR. String splitting by comma would incorrectly shift amount to the next column.",
        "exercise": "Add schema validation for id, city and nonnegative decimal amount. Return a structured rejection reason.",
        "solutionHint": "Use Decimal for currency and verify DictReader.fieldnames before processing."
      },
      {
        "title": "Stream files and isolate bad records",
        "concept": "A generator reads one row at a time, reducing peak memory compared with loading every object at once. For large files, validate each record and route rejected rows to a separate report. Do not let one malformed record silently disappear: log a safe row number and reason, avoiding personally identifiable values.",
        "example": "def valid(rows):\n    for row in rows:\n        if row[\"id\"].strip():\n            yield row\nprint(list(valid([{\"id\":\"x\"},{\"id\":\" \"}])))",
        "walkthrough": "The first item passes; the whitespace-only id fails. Iteration is lazy until the list consumes the generator. In production, keep counters for rejected data.",
        "exercise": "Write a streaming CSV validator with a rejection count and unit tests for blank or duplicate identifiers.",
        "solutionHint": "Separate parse, validation and transformation into pure functions."
      },
      {
        "title": "Make retries idempotent",
        "concept": "A retry should not duplicate the same business event. Prefer a stable business key and upsert/merge semantics; writing to a temporary output and atomically publishing can prevent half-written files. A blind append is unsafe when jobs can run more than once.",
        "example": "events=[{\"id\":\"a\",\"v\":1},{\"id\":\"a\",\"v\":2},{\"id\":\"b\",\"v\":3}]\nlatest={e[\"id\"]:e for e in events}\nprint(sorted(latest.items()))",
        "walkthrough": "The map retains the last occurrence of a with value 2 and b with value 3. For production correctness, decide which timestamp/version wins instead of relying on arrival order.",
        "exercise": "Implement an upsert by event ID and update timestamp; test a rerun that repeats all inputs.",
        "solutionHint": "A second identical run should leave the same final state and row count."
      }
    ],
    "quiz": [
      {
        "question": "Why not parse CSV with split(\",\")?",
        "options": [
          "It is too fast",
          "Quoted commas and escapes break splitting",
          "Python forbids split",
          "CSV has no headers"
        ],
        "correct": 1,
        "explanation": "A quoted comma belongs to its cell."
      },
      {
        "question": "What makes a pipeline idempotent?",
        "options": [
          "Each retry adds a row",
          "Same input rerun yields same committed result",
          "It logs everything",
          "It has an API"
        ],
        "correct": 1,
        "explanation": "Stable IDs and merge semantics are essential."
      },
      {
        "question": "Why use a generator for large input?",
        "options": [
          "Automatic GPU speed",
          "Fewer schemas",
          "Lazy iteration and lower memory pressure",
          "Disables validation"
        ],
        "correct": 2,
        "explanation": "Generators need not materialize all rows."
      }
    ]
  },
  {
    "id": "sql-analytics-engineering",
    "title": "Advanced SQL: Window Functions, Dedup & Star Schemas",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Solve production analytics problems with correct row grain, deterministic windows, explicit NULL handling and dimensional modeling.",
    "source": "https://www.postgresql.org/docs/current/tutorial-window.html",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Window function: retain the newest event",
        "concept": "ROW_NUMBER partitions data by a business ID; ordering by update timestamp and a unique ingestion sequence makes winner selection deterministic. A WHERE filter must happen in an outer query/CTE because window functions are evaluated after normal row filtering. Preserve discarded changes in an audit trail when required.",
        "example": "WITH ranked AS (\n  SELECT order_id, status, updated_at,\n         ROW_NUMBER() OVER(PARTITION BY order_id ORDER BY updated_at DESC, ingest_id DESC) AS rn\n  FROM raw_orders\n) SELECT order_id,status FROM ranked WHERE rn=1;",
        "walkthrough": "For order o7 with statuses pending at 10:00 and paid at 10:05, rn=1 belongs to paid. An ingest_id breaks ties if both have the same timestamp.",
        "exercise": "Write a query that chooses one customer version and a test for equal timestamps.",
        "solutionHint": "Use a composite ORDER BY and filter rn=1 outside the window calculation."
      },
      {
        "title": "Join cardinality and double counting",
        "concept": "If orders are joined to line items, every order field is repeated for each item. Summing an order-level total after a one-to-many join inflates revenue. Aggregate each grain separately or derive totals from fact lines at their own grain. Verify primary/foreign key assumptions with tests.",
        "example": "SELECT o.order_id, COUNT(*) AS line_count\nFROM orders o JOIN order_items i ON i.order_id=o.order_id\nGROUP BY o.order_id;",
        "walkthrough": "An order with three items yields line_count=3. SUM(o.order_total) after the join would count its order-level amount three times; fix the aggregation grain.",
        "exercise": "Show two correct ways to compute daily revenue using orders and order_items.",
        "solutionHint": "Sum the one-row-per-order fact or aggregate item amounts, never duplicated order totals."
      },
      {
        "title": "Star schema and slowly changing dimensions",
        "concept": "A fact table records events or measurable transactions; dimensions describe entities such as users and products. For history, a Type 2 dimension stores effective-from/to ranges so analytics can join to attributes valid at event time. A current-only dimension may be simpler when historical states do not matter.",
        "example": "SELECT f.order_id, d.segment\nFROM fact_orders f\nJOIN dim_customer d ON d.customer_id=f.customer_id\n AND f.ordered_at >= d.valid_from\n AND (d.valid_to IS NULL OR f.ordered_at < d.valid_to);",
        "walkthrough": "A transaction from February matches the segment effective in February, not whatever label the customer has today. Half-open validity intervals avoid double matches at boundaries.",
        "exercise": "Design fact_orders and dim_customer SCD2; explain what happens when a customer changes segment mid-month.",
        "solutionHint": "Use a surrogate dimension key and validity interval checks for overlapping versions."
      }
    ],
    "quiz": [
      {
        "question": "Which is correct for one latest row per key?",
        "options": [
          "COUNT(*) only",
          "ROW_NUMBER over partition with deterministic order",
          "ORDER BY without LIMIT",
          "DISTINCT on all columns"
        ],
        "correct": 1,
        "explanation": "Window ranking explicitly chooses the latest version."
      },
      {
        "question": "Summing an order total after joining items risks…",
        "options": [
          "More accurate result",
          "Multiplying totals",
          "No effect",
          "Better indexes"
        ],
        "correct": 1,
        "explanation": "One-to-many joins replicate order-level fields."
      },
      {
        "question": "SCD Type 2 is useful when…",
        "options": [
          "History is required",
          "Every value is constant",
          "Only current values matter",
          "No keys exist"
        ],
        "correct": 0,
        "explanation": "It preserves historical dimension versions."
      }
    ]
  },
  {
    "id": "pyspark-distributed-processing",
    "title": "Apache Spark 4.x / PySpark: Distributed Batch Processing",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Build inspectable Spark DataFrame transformations; understand shuffle, partitioning and deterministic aggregation rather than treating Spark as just faster pandas.",
    "source": "https://spark.apache.org/docs/latest/api/python/",
    "jobPrep": false,
    "lessons": [
      {
        "title": "DataFrame transforms are lazily planned",
        "concept": "Most Spark DataFrame transforms build a logical execution plan; an action like collect, count or write triggers computation. Creating a DataFrame does not mean its pipeline has executed. Avoid collecting large distributed datasets into driver memory; preview with limit and inspect the physical plan with explain.",
        "example": "from pyspark.sql import SparkSession\nspark=SparkSession.builder.master(\"local[2]\").appName(\"clp\").getOrCreate()\ndf=spark.createDataFrame([(\"north\",10),(\"north\",20)], [\"region\",\"amount\"])\nresult=df.groupBy(\"region\").sum(\"amount\")\nresult.show()",
        "walkthrough": "Creating result is a lazy transformation. show() triggers the job and emits one row for north with sum(amount)=30. Requires a local PySpark installation, not executed by the browser.",
        "exercise": "Run locally, call result.explain(), and compare the plan before/after filtering rows.",
        "solutionHint": "Keep source examples tiny and explicit; measure rather than assume cluster speedup."
      },
      {
        "title": "Narrow vs wide operations and shuffle",
        "concept": "A row filter is typically narrow: each partition can decide locally. groupByKey, joins and aggregations may require a shuffle, redistributing rows across executors. Network and skew are important bottlenecks. Partitioning by an extremely hot key can overload one task; distinguish coalesce from repartition use cases.",
        "example": "from pyspark.sql import functions as F\nfiltered=df.filter(F.col(\"amount\")>0)\naggregated=filtered.groupBy(\"region\").agg(F.sum(\"amount\").alias(\"revenue\"))\naggregated.explain()",
        "walkthrough": "The filter can be evaluated per input partition. The grouped sum needs all north rows together, normally adding an exchange/shuffle in the physical plan.",
        "exercise": "Build an input with 90% one region; explain how skew changes task durations.",
        "solutionHint": "Inspect Spark UI task duration and shuffle read metrics, not only job wall time."
      },
      {
        "title": "Deterministic deduplication by update timestamp",
        "concept": "Dropping duplicates by ID without a tie-breaking rule leaves the chosen version unspecified. Use a window with updated_at DESC and a second stable field to retain the current row; validate null timestamps and empty IDs first. Streaming deduplication has additional state and watermark considerations.",
        "example": "from pyspark.sql import Window,functions as F\nw=Window.partitionBy(\"order_id\").orderBy(F.col(\"updated_at\").desc(),F.col(\"seq\").desc())\nlatest=orders.withColumn(\"rank\",F.row_number().over(w)).filter(\"rank=1\").drop(\"rank\")",
        "walkthrough": "For two versions of the same order, the higher timestamp wins. seq breaks timestamp ties. Unlike dropDuplicates, the business selection rule is documented.",
        "exercise": "Implement the window for three conflicting records and test shuffling input row order.",
        "solutionHint": "The final chosen version must not change when records arrive in a different order."
      }
    ],
    "quiz": [
      {
        "question": "Which operation actually triggers Spark execution?",
        "options": [
          "withColumn",
          "filter",
          "count",
          "select"
        ],
        "correct": 2,
        "explanation": "Most transformations are lazy; actions launch jobs."
      },
      {
        "question": "Why can groupBy become expensive?",
        "options": [
          "Only strings allowed",
          "Data needs a shuffle across partitions",
          "It always runs on driver",
          "No caching"
        ],
        "correct": 1,
        "explanation": "Grouping co-locates rows with matching keys."
      },
      {
        "question": "Why not dropDuplicates([\"id\"]) for latest version?",
        "options": [
          "It sorts first",
          "Winner is not defined by timestamp",
          "It requires Kafka",
          "Only works in Java"
        ],
        "correct": 1,
        "explanation": "A timestamp-ordered window is explicit."
      }
    ]
  },
  {
    "id": "kafka-cdc-streaming",
    "title": "Kafka & Change Data Capture: Events, Offsets and Replay",
    "track": "DATA",
    "level": "Intermediate → Advanced",
    "why": "Understand partition ordering, delivery guarantees, replayable CDC streams and exactly-once boundaries using inspectable sequences.",
    "source": "https://kafka.apache.org/design/",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Ordering applies inside a partition",
        "concept": "Kafka topics contain partitions; order is guaranteed within a given partition rather than globally across all partitions. Use a stable message key for events about the same entity so compatible partitioning keeps their sequence together. Partition increases can change key-to-partition mapping; include sequence/version fields if order matters.",
        "example": "const events=[{key:\"o1\",version:1},{key:\"o1\",version:2}];\nconsole.log(events.map(e=>`${e.key}:v${e.version}`));",
        "walkthrough": "For the same order key, the producer intends v1 then v2; consuming from one partition preserves that log order. Events from other partitions can interleave.",
        "exercise": "Design a key strategy for account balance changes and explain when a global ordering guarantee is unavailable.",
        "solutionHint": "Use account ID as key and guard state with monotonically increasing sequence/version."
      },
      {
        "title": "At-least-once delivery and idempotent sink",
        "concept": "A consumer can process a record and crash before committing its offset. On restart, the same record may be read again. Upserting by event ID/version keeps the final state stable. Kafka exactly-once transactions have scoped guarantees; they do not automatically make arbitrary external database writes exactly once.",
        "example": "const delivered=[{id:\"e1\",amount:20},{id:\"e1\",amount:20},{id:\"e2\",amount:10}];\nconst unique=[...new Map(delivered.map(e=>[e.id,e])).values()];\nconsole.log(unique.reduce((s,e)=>s+e.amount,0));",
        "walkthrough": "Two deliveries of e1 collapse to one business event, so the final total is 30 rather than 50. Production consumers must coordinate keys, schema and commits.",
        "exercise": "Draw the failure window around sink commit and Kafka offset commit; write a replay test.",
        "solutionHint": "Idempotent upsert or inbox table mitigates duplicates across restarts."
      },
      {
        "title": "CDC: insert, update, delete, and tombstones",
        "concept": "CDC captures source database changes, often with operation kind and log sequence. A downstream current-state table applies operations by key; DELETE must remove or mark a row rather than be ignored. Backfills require a snapshot plus a correctly ordered stream checkpoint to avoid gaps and duplicates.",
        "example": "const state=new Map([[\"a\",{value:1}]]);\nfor(const change of [{op:\"u\",id:\"a\",value:3},{op:\"d\",id:\"a\"}]) {\n  if(change.op===\"d\")state.delete(change.id); else state.set(change.id,{value:change.value});\n}\nconsole.log(state.size);",
        "walkthrough": "After update, a has value 3. The next delete removes it, leaving zero active rows. A delete event must be part of the transformation contract.",
        "exercise": "Implement CDC apply with sequence numbers, late updates and duplicate deletes.",
        "solutionHint": "Reject stale sequence numbers; document hard-delete versus soft-delete retention."
      }
    ],
    "quiz": [
      {
        "question": "Kafka message order is guaranteed…",
        "options": [
          "Globally across all partitions",
          "Within each partition",
          "Only when JSON",
          "Only at most once"
        ],
        "correct": 1,
        "explanation": "Partition boundaries are crucial to ordering."
      },
      {
        "question": "Why is an idempotent sink needed for at-least-once consumers?",
        "options": [
          "To change format",
          "To tolerate redelivered events",
          "To encrypt messages",
          "To increase partitions"
        ],
        "correct": 1,
        "explanation": "Replays can deliver a previously processed record."
      },
      {
        "question": "What should a CDC delete do in a current-state table?",
        "options": [
          "Always ignore",
          "Reinsert old value",
          "Delete or mark record per contract",
          "Duplicate it"
        ],
        "correct": 2,
        "explanation": "Deletion semantics must be preserved."
      }
    ]
  },
  {
    "id": "airflow-3-orchestration",
    "title": "Apache Airflow 3: DAGs, Retries & Data-Aware Scheduling",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Create schedulable, testable batch DAGs with clear dependencies, idempotent tasks, retry safety and backfill policy.",
    "source": "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/taskflow.html",
    "jobPrep": false,
    "lessons": [
      {
        "title": "TaskFlow dependencies are a real DAG",
        "concept": "In Airflow 3, the DAG and task decorators can be imported from airflow.sdk. Calling a decorated task within a DAG constructs dependencies instead of executing it immediately. The scheduler decides which task instance runs. Each task should do bounded work, accept explicit inputs and use a durable external store for large datasets instead of passing huge objects between tasks.",
        "example": "from airflow.sdk import dag, task\nimport pendulum\n@dag(schedule=None,start_date=pendulum.datetime(2026,1,1,tz=\"UTC\"),catchup=False)\ndef etl():\n    @task\n    def extract(): return 3\n    @task\n    def transform(n:int): return n*2\n    transform(extract())\netl()",
        "walkthrough": "The graph has extract then transform, with an XCom carrying the small integer 3. TaskFlow registers dependencies; it does not calculate 6 during DAG parsing. Requires Airflow 3 locally.",
        "exercise": "Make a DAG with extract, validate and publish tasks; draw its dependency graph.",
        "solutionHint": "Keep validation as a task that prevents publish when rows violate contract."
      },
      {
        "title": "Retry-safe tasks and backfills",
        "concept": "Retries run task logic again and may repeat side effects. Use a stable partition key such as data_interval_start and atomic publish or merge to avoid duplicate rows. Backfilling a month should reconstruct correct historical partitions, not append multiple copies when re-run. Pin timezone and data interval semantics.",
        "example": "def partition_key(day):\n    return f\"orders/day={day}\"\nprint(partition_key(\"2026-11-16\"))",
        "walkthrough": "The generated destination is stable for the same interval. A safe job replaces/merges that partition on retry rather than appending duplicates.",
        "exercise": "Describe recovery after validation succeeds but publish fails and the scheduler retries.",
        "solutionHint": "Use commit-on-success, idempotent destinations and data interval key in write path."
      },
      {
        "title": "Scheduling versus freshness",
        "concept": "A scheduled DAG succeeding at 08:00 does not guarantee that the source file was ready at 08:00. Distinguish orchestration state, source freshness and output SLA. For upstream-dependent workflows consider assets/sensors and an alert when expected data is absent; avoid unbounded waiting that blocks workers.",
        "example": "const sourceUpdated=\"2026-11-16T07:10:00Z\", expectedBy=\"2026-11-16T08:00:00Z\";\nconsole.log(Date.parse(sourceUpdated)<=Date.parse(expectedBy));",
        "walkthrough": "The sample timestamp is before the target time so this boolean is true; the check says nothing about completeness or record correctness.",
        "exercise": "Define an SLO and monitoring signal for a daily revenue table that must be ready by 09:00.",
        "solutionHint": "Alert on last successful table publish and source completeness, not just DAG state."
      }
    ],
    "quiz": [
      {
        "question": "TaskFlow task calls inside a DAG definition create…",
        "options": [
          "Immediate Python compute",
          "Scheduler dependency graph",
          "Database migrations",
          "OpenAPI routes"
        ],
        "correct": 1,
        "explanation": "Decorated calls are task references."
      },
      {
        "question": "A retry-safe publish should…",
        "options": [
          "Always append",
          "Use partition-scoped replace/upsert",
          "Disable audit",
          "Skip tests"
        ],
        "correct": 1,
        "explanation": "Replaying a partition should not duplicate facts."
      },
      {
        "question": "A green DAG alone proves…",
        "options": [
          "Data completeness",
          "Freshness to consumer",
          "Only task execution status",
          "Correct business metrics"
        ],
        "correct": 2,
        "explanation": "Data correctness requires separate checks."
      }
    ]
  },
  {
    "id": "dbt-transformation-testing",
    "title": "dbt: Analytics Models, Incremental Loads & Tests",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Create versioned SQL transformations, choose materializations intentionally and test data contracts before exposing analytic tables.",
    "source": "https://docs.getdbt.com/docs/build/incremental-models-overview",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Models and lineage via ref",
        "concept": "A dbt model is typically a SELECT statement materialized according to config. ref resolves another dbt model and its dependency, so builds can follow a lineage graph instead of hard-coded schema names. Separate staging cleanup from curated marts and name the grain in each model description.",
        "example": "-- models/marts/orders_by_region.sql\nselect region, sum(amount) as total_amount\nfrom {{ ref(\"stg_orders\") }}\nwhere status = 'paid'\ngroup by region",
        "walkthrough": "dbt resolves stg_orders to the actual relation and creates a dependency edge. Only paid rows contribute to each region total; note amount currency and null policy.",
        "exercise": "Design staging and mart models with tests on order_id and allowed status values.",
        "solutionHint": "Use sources and ref; document whether amount is at line or order grain."
      },
      {
        "title": "Incremental models and late-arriving changes",
        "concept": "Incremental materialization processes a subset of source records after the initial full run. A unique_key helps merging; updated_at alone may miss late-arriving rows. Include an overlap window or source change feed and deduplicate by the latest update before merge. Distinguish an incremental current-state table from historical snapshots.",
        "example": "{{ config(materialized=\"incremental\", unique_key=\"order_id\", incremental_strategy=\"merge\") }}\nselect order_id, status, updated_at from {{ ref(\"stg_orders\") }}\n{% if is_incremental() %}\nwhere updated_at >= (select coalesce(max(updated_at),cast('1900-01-01' as timestamp)) - interval '2 day' from {{ this }})\n{% endif %}",
        "walkthrough": "Illustrative SQL pattern: on subsequent runs, it reprocesses the last two days of updates so delayed changes can merge. Exact interval syntax and merge availability depend on the warehouse adapter.",
        "exercise": "Write a case with a 36-hour late event and explain whether a one-day overlap catches it.",
        "solutionHint": "A two-day overlap catches it assuming updated_at reflects source changes; add dedup before merge."
      },
      {
        "title": "Tests and snapshots mean different things",
        "concept": "Data tests like not_null, unique and relationships assert row quality. Snapshot versioning instead records historical attribute changes over time; snapshots cannot reconstruct every overwritten intermediate state between runs. Use both when required; also monitor source freshness and reconcile totals after incremental loading.",
        "example": "models:\n  - name: stg_orders\n    columns:\n      - name: order_id\n        data_tests: [not_null, unique]\n      - name: status\n        data_tests:\n          - accepted_values:\n              arguments:\n                values: [placed, paid, refunded]",
        "walkthrough": "These dbt YAML tests reject null or duplicate order IDs and status values outside the list; the accepted_values arguments shape is supported by recent dbt versions.",
        "exercise": "Create a failing seed containing a duplicate key and one unexpected status; explain test results.",
        "solutionHint": "A test query passes only if it returns zero violating rows."
      }
    ],
    "quiz": [
      {
        "question": "What does ref() provide?",
        "options": [
          "Only UI styling",
          "Model dependency + relation resolution",
          "User auth",
          "Kafka offset"
        ],
        "correct": 1,
        "explanation": "ref establishes lineage and warehouse relation."
      },
      {
        "question": "Why an overlap window in incremental loads?",
        "options": [
          "To hide data",
          "To catch late updates",
          "To force full refresh",
          "To remove keys"
        ],
        "correct": 1,
        "explanation": "Recent partitions or time intervals may contain late changes."
      },
      {
        "question": "What does a unique dbt test detect?",
        "options": [
          "Only NULLs",
          "Duplicate values in target column",
          "Network latency",
          "Large datasets"
        ],
        "correct": 1,
        "explanation": "The test returns conflicting rows and fails on nonzero violations."
      }
    ]
  },
  {
    "id": "lakehouse-iceberg-parquet",
    "title": "Lakehouse: Parquet, Apache Iceberg & Table Evolution",
    "track": "DATA",
    "level": "Intermediate → Advanced",
    "why": "Understand compressed columnar files, transactional table metadata, schema evolution, partition pruning and safe data maintenance.",
    "source": "https://iceberg.apache.org/docs/latest/evolution/",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Columnar Parquet and predicate pushdown",
        "concept": "Parquet stores values in columns with metadata/statistics to enable engines to read fewer bytes for selective queries. It is a file format, not a complete database table contract. Partitioning, schema compatibility and transactional guarantees depend on the surrounding table format and catalog. Avoid making many tiny files, which can overwhelm metadata/listing and planning work.",
        "example": "SELECT customer_id, total FROM orders\nWHERE order_date >= DATE '2026-11-01';",
        "walkthrough": "If order_date is a partition key in the lake, a compatible engine may skip unrelated dates. Column pruning can read only customer_id and total; actual speed depends on file layout.",
        "exercise": "Compare row-oriented CSV with Parquet for a query that reads two of 30 columns.",
        "solutionHint": "Discuss column pruning, compression, schema metadata and writing overhead."
      },
      {
        "title": "Iceberg schema and partition evolution",
        "concept": "Iceberg tracks schema fields using identifiers and supports adding, renaming and widening selected types without rewriting all data. Partition specs can evolve while earlier files remain under their old spec. Hidden partitioning lets queries use logical columns rather than manually encoding folders. Metadata maintenance and compaction remain operational concerns.",
        "example": "ALTER TABLE lake.orders ADD COLUMN coupon_code STRING;\n-- Engine-specific SQL syntax; check catalog/version.",
        "walkthrough": "A new field is added to the logical table schema; old records lack values and read as null where supported. Old partitions are not silently rewritten.",
        "exercise": "Design a migration from day partitions to hour partitions and explain coexistence of old/new files.",
        "solutionHint": "List query correctness, catalog snapshot, schema change and compaction tests."
      },
      {
        "title": "Snapshot isolation and data retention",
        "concept": "Table snapshots describe committed versions of a dataset and can support rollback/time travel within retention limits. Deleting orphaned files or expiring snapshots changes the ability to inspect history; schedule cleanup with governance requirements. A file present in storage is not proof it is part of the current committed table snapshot.",
        "example": "const snapshots=[{id:1,rows:20},{id:2,rows:24}];\nconsole.log(snapshots.at(-1)?.rows);",
        "walkthrough": "The illustrative committed head has 24 rows. In a real Iceberg table, the catalog/metadata reference determines the visible snapshot, not file listing order.",
        "exercise": "Write retention policy for recoverability and compliance, including when orphan cleanup is permitted.",
        "solutionHint": "Specify rollback window, storage costs, legal hold and versioned metadata ownership."
      }
    ],
    "quiz": [
      {
        "question": "Parquet is primarily…",
        "options": [
          "Message broker",
          "Columnar file format",
          "Scheduler",
          "Web framework"
        ],
        "correct": 1,
        "explanation": "Parquet describes file storage layout."
      },
      {
        "question": "Why track Iceberg partition specs?",
        "options": [
          "To preserve query correctness across evolution",
          "To make PNGs",
          "To remove keys",
          "To replace SQL"
        ],
        "correct": 0,
        "explanation": "Old and new partition layouts can coexist."
      },
      {
        "question": "A table snapshot represents…",
        "options": [
          "All files ever uploaded",
          "One committed table state",
          "Kafka consumer group",
          "Airflow retry count"
        ],
        "correct": 1,
        "explanation": "Snapshot metadata defines visible committed data."
      }
    ]
  },
  {
    "id": "cloud-data-platforms",
    "title": "Cloud Data Engineering: Object Storage, Warehouses & Cost",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Design vendor-aware yet portable data flows using object storage, warehouses, IAM and query pruning without assuming cloud bills are free.",
    "source": "https://docs.cloud.google.com/bigquery/docs/querying-partitioned-tables",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Object storage and least-privilege pipelines",
        "concept": "Raw data commonly lands in object storage; jobs read permitted prefixes and write curated outputs. Grant each pipeline only required read/write permissions, restrict public access and encrypt sensitive data. Storage paths are not authorization boundaries. Keep secrets out of source, notebooks and task logs; use managed identities or short-lived credentials.",
        "example": "raw = \"gs://learning-raw/orders/2026-11-16/\"\ncurated = \"gs://learning-curated/orders_daily/\"\nprint(raw != curated)",
        "walkthrough": "The paths separate ingestion from curated output. This snippet demonstrates naming only and does not access a cloud account or create resources.",
        "exercise": "Draw an IAM matrix for an ingest service, transform service and analyst role.",
        "solutionHint": "Analyst can query curated outputs, not modify raw objects or read secret buckets."
      },
      {
        "title": "BigQuery partition pruning and clustering",
        "concept": "Filtering on a partition column can reduce scanned bytes by excluding irrelevant partitions. Clustering arranges storage blocks within a table/partition and may improve block pruning for selective filters. Neither guarantee is universal; query execution plans and billed bytes decide whether the change helped. Avoid SELECT * when only a few fields are needed.",
        "example": "SELECT order_id, amount\nFROM `my_project.sales.orders`\nWHERE order_date BETWEEN DATE '2026-11-01' AND DATE '2026-11-07';",
        "walkthrough": "For a table partitioned on order_date, only the requested seven days are eligible to scan. Actual bytes and charge depend on storage and engine rules; dataset/project names are placeholders.",
        "exercise": "Rewrite SELECT * with a date filter and compare estimated scanned bytes using query dry-run.",
        "solutionHint": "Check partition filter, required columns and clustering effectiveness in query statistics."
      },
      {
        "title": "Architecture alternatives and operating cost",
        "concept": "AWS S3+Glue/Athena/Redshift, GCP Cloud Storage+Dataflow/BigQuery, and Azure Data Lake+Data Factory/Synapse/Fabric serve overlapping jobs with different interfaces and billing. Choose based on workload, data residency, skills and cost model. Avoid claims that one provider is universally cheapest or zero-maintenance.",
        "example": "const monthlyBytes=500*1024**3;\nconst tebibytes=monthlyBytes/1024**4;\nconsole.log(tebibytes.toFixed(4));",
        "walkthrough": "Five hundred GiB equals about 0.4883 TiB. Storage sizes are only one input into cloud cost; operations, transfer, scan and reservation costs also matter.",
        "exercise": "Compare a managed warehouse with a self-managed Spark cluster for a 2 TB daily transformation.",
        "solutionHint": "Document assumptions for usage, retention, SLA, region, operations and support."
      }
    ],
    "quiz": [
      {
        "question": "Best first data access policy?",
        "options": [
          "Public bucket",
          "Least-privilege service identities",
          "Shared admin keys",
          "Credentials in source"
        ],
        "correct": 1,
        "explanation": "Access should match necessary duties."
      },
      {
        "question": "Why filter on a warehouse partition column?",
        "options": [
          "Reduce scanned partitions",
          "Increase duplicates",
          "Skip validation",
          "Encrypt output"
        ],
        "correct": 0,
        "explanation": "Pruning can avoid reading unrelated partitions."
      },
      {
        "question": "Does choosing cloud object storage automatically make a system zero-cost?",
        "options": [
          "Always",
          "Only for SQL",
          "No",
          "Only in AWS"
        ],
        "correct": 2,
        "explanation": "Storage, scans, transfers and operations can incur charges."
      }
    ]
  },
  {
    "id": "data-quality-observability",
    "title": "Data Quality, Contracts, Lineage & Incident Response",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Design testable guarantees for correctness, freshness, schema changes, privacy and failure recovery; measure pipeline behavior rather than presenting fabricated reliability stats.",
    "source": "https://docs.getdbt.com/docs/build/data-tests",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Define tests by business invariant",
        "concept": "Generic tests such as not-null and unique catch common issues, but domain-specific checks guard amounts, allowed state transitions, units and referential integrity. A row-count check alone does not prove correct data if all values were shifted to the wrong field. Use quarantines for failed records, document severity and retain source line identifiers.",
        "example": "const rows=[{id:\"a\",amount:10},{id:\"b\",amount:-5}];\nconst bad=rows.filter(r=>!r.id||r.amount<0);\nconsole.log(bad.map(r=>r.id));",
        "walkthrough": "Only b violates the nonnegative amount rule. A real payments system may require negative refunds as a separate transaction type, so the rule depends on the source contract.",
        "exercise": "Write checks for uniqueness, amount, currency, event timestamp and cross-table reconciliation.",
        "solutionHint": "State assumptions and represent valid refunds without silently discarding them."
      },
      {
        "title": "Freshness, availability and lineage",
        "concept": "Freshness is how old the newest usable record is, not whether the scheduler last ran. Availability measures whether consumers can query the expected dataset. Lineage connects raw sources to downstream transformations so incidents can identify impact. Document thresholds based on user needs and distinguish source delay from processing delay.",
        "example": "const now=Date.parse(\"2026-11-16T12:00:00Z\");\nconst latest=Date.parse(\"2026-11-16T10:30:00Z\");\nconsole.log((now-latest)/60000);",
        "walkthrough": "The example last record is 90 minutes old. Whether this is an incident depends on the agreed freshness SLO; it is not a measured uptime statistic.",
        "exercise": "Define SLOs for source arrival, data freshness and dashboard availability with escalation steps.",
        "solutionHint": "Alert on both freshness and reconciliation; attach a downstream impact list."
      },
      {
        "title": "Privacy-aware operations and recoverability",
        "concept": "Data engineers often see sensitive identifiers. Redact or hash personal fields in logs, enforce retention and deletion policies, and audit reads/exports. Store dead-letter records with restricted access; they may be more sensitive than valid outputs. Test restoring from last committed snapshot and replaying from a source checkpoint before relying on backups.",
        "example": "const safe={eventId:\"e1\",reason:\"invalid amount\",row:23};\nconsole.log(JSON.stringify(safe));",
        "walkthrough": "The error log contains a row number and rejection reason but no name, email or payment details. Access controls remain necessary for raw payloads.",
        "exercise": "Design an incident drill for corrupt transformation followed by rollback and replay.",
        "solutionHint": "Record root cause, source checkpoint, fix, reconciliation and data access audit."
      }
    ],
    "quiz": [
      {
        "question": "A row count can be equal while values are incorrect. True?",
        "options": [
          "False",
          "Only on Spark",
          "True",
          "Only CSV"
        ],
        "correct": 2,
        "explanation": "Quantity and semantic correctness require different tests."
      },
      {
        "question": "Freshness means…",
        "options": [
          "Latest record age relative to need",
          "Number of DAGs",
          "Amount of RAM",
          "CSV size"
        ],
        "correct": 0,
        "explanation": "Freshness is a time-based property of usable data."
      },
      {
        "question": "What belongs in an error log?",
        "options": [
          "Raw passwords",
          "Full PII record",
          "Safe row identifier and failure reason",
          "All secrets"
        ],
        "correct": 2,
        "explanation": "Logs must avoid exposing sensitive payloads."
      }
    ]
  },
  {
    "id": "data-engineering-system-design",
    "title": "Data Engineering System Design & Portfolio Capstone",
    "track": "DATA",
    "level": "Advanced",
    "why": "Architect an auditable, tested pipeline with backfill, cost estimates, data contracts and a real portfolio project built from transparent sample data.",
    "source": "https://docs.aws.amazon.com/prescriptive-guidance/latest/aws-caf-platform-perspective/data-eng.html",
    "jobPrep": false,
    "lessons": [
      {
        "title": "Bronze/silver/gold is a governance contract, not three folders",
        "concept": "A layered pipeline often retains raw input, validates and normalizes data, then publishes consumer-specific marts. Each layer needs documented schema ownership and retention. A corrupt record should be quarantined with a reason instead of disappearing. Avoid calling a folder gold if there are no quality checks or consumer guarantees.",
        "example": "const raw=[{id:\"a\",amount:\"10.50\"},{id:\"b\",amount:\"bad\"}];\nconst clean=raw.filter(r=>/^\\d+(?:\\.\\d{1,2})?$/.test(r.amount));\nconsole.log({raw:raw.length,valid:clean.length,rejected:raw.length-clean.length});",
        "walkthrough": "The raw layer has 2 records; validation retains a and rejects b. A real project stores a safe rejection report so reviewers can reconcile input/output counts.",
        "exercise": "Build raw landing, validated order facts and daily-region totals from a CSV input using the included lab.",
        "solutionHint": "Reconcile input = accepted + rejected and accepted = unique + superseded versions."
      },
      {
        "title": "Backfill and atomic publication",
        "concept": "A backfill recomputes historical partitions, while a retry reattempts a failed interval. Both must be safe to run more than once. Write into staging, validate counts and business metrics, and publish a committed version atomically where supported. A partial publish should never appear as success.",
        "example": "const existing=new Map([[\"2026-11-15\",30]]);\nconst recomputed={date:\"2026-11-15\",amount:35};\nexisting.set(recomputed.date,recomputed.amount);\nconsole.log(existing.size,existing.get(\"2026-11-15\"));",
        "walkthrough": "The same date is replaced with corrected amount 35; the map still has one partition. This is an analogy for idempotent partition replacement, not a transactional warehouse implementation.",
        "exercise": "Explain how a data correction from six months ago propagates into a dashboard without double counting.",
        "solutionHint": "Record source version, impacted partitions, validation results and publish version."
      },
      {
        "title": "System design interview and project evidence",
        "concept": "A credible portfolio shows runnable code, test fixtures, explicit assumptions, failure handling, resource use and how to reproduce results. Avoid claiming real streaming throughput or cost unless actually measured. In interviews, ask about peak events, retention, lateness and consumers before choosing Kafka or Spark. Use a simpler batch pipeline when it meets the requirements.",
        "example": "const requirements={freshnessMinutes:60,eventsPerDay:10000,historyDays:90};\nconsole.log(requirements.freshnessMinutes>=60?\"hourly batch candidate\":\"lower-latency design needed\");",
        "walkthrough": "The toy requirements allow an hourly batch candidate, but the final design also depends on SLA buffer, processing time and failure recovery. No production benchmark is implied.",
        "exercise": "Prepare a five-minute architecture walkthrough and show two negative integration tests.",
        "solutionHint": "Explain API/source ingestion, schema, storage, transforms, failure/replay and observability."
      }
    ],
    "quiz": [
      {
        "question": "Bronze/silver/gold layers are most useful when…",
        "options": [
          "Each has a clear quality/consumer contract",
          "Only folder names exist",
          "No validation runs",
          "All data is public"
        ],
        "correct": 0,
        "explanation": "Layer labels should encode real quality gates."
      },
      {
        "question": "A repeat backfill should…",
        "options": [
          "Double existing rows",
          "Change all IDs",
          "Produce the same committed state",
          "Skip audit"
        ],
        "correct": 2,
        "explanation": "Idempotency is essential for recomputation."
      },
      {
        "question": "What is credible portfolio evidence?",
        "options": [
          "Fake 99.99% uptime",
          "Runnable code, tests and measured facts",
          "Invented users",
          "Guaranteed placement"
        ],
        "correct": 1,
        "explanation": "Reproducibility and transparent measurement matter."
      }
    ]
  },
  {
    "id": "data-engineer-job-prep",
    "title": "Data Engineer Job Preparation: SQL, Python, Spark & Design",
    "track": "DATA",
    "level": "Intermediate → Interview",
    "why": "Solve original screening-style problems with dry runs, expected answers and practical design tradeoffs; no leaked employer questions or placement claims.",
    "source": "https://roadmap.sh/data-engineer",
    "jobPrep": true,
    "lessons": [
      {
        "title": "SQL interview: latest row and top-N by partition",
        "concept": "Many interviews test row grain, ROW_NUMBER, dense_rank and ties. Before writing a query, ask whether the question wants latest event, highest distinct salary or top N records including ties. A dense rank counts distinct values; a row number ranks individual rows even when values tie.",
        "example": "SELECT team, employee, salary,\n       DENSE_RANK() OVER(PARTITION BY team ORDER BY salary DESC) AS salary_rank\nFROM employees;",
        "walkthrough": "For one team with salaries 100, 100, 80 the dense ranks are 1, 1, 2. ROW_NUMBER would assign different ranks to the two 100 salaries with a tie-breaker.",
        "exercise": "Solve second-highest distinct salary per department, including a department with one distinct salary.",
        "solutionHint": "Use DENSE_RANK=2 and explain that no second rank returns no row."
      },
      {
        "title": "Python interview: deduplicate latest and validate",
        "concept": "Ask how to handle duplicated events that arrive out of order. Use a stable key plus version/timestamp, reject missing identifiers and preserve a deterministic tie-breaking policy. Discuss memory bounds: a dict holding every seen key may not work for a billion-row unbounded stream without TTL and persisted state.",
        "example": "events=[{\"id\":\"o1\",\"version\":1,\"value\":5},{\"id\":\"o1\",\"version\":3,\"value\":9},{\"id\":\"o1\",\"version\":2,\"value\":7}]\nlatest={}\nfor e in events:\n    if e[\"id\"] not in latest or e[\"version\"]>latest[e[\"id\"]][\"version\"]:\n        latest[e[\"id\"]]=e\nprint(latest[\"o1\"][\"value\"])",
        "walkthrough": "Versions arrive 1,3,2; the map keeps version 3 with value 9. The output does not depend on arrival order (unless versions tie, which needs a documented rule).",
        "exercise": "Add bad IDs, duplicate versions and ten thousand keys; analyze complexity and memory.",
        "solutionHint": "State O(n) scan and O(unique keys) storage, plus tie rule."
      },
      {
        "title": "Architecture interview: explain correctness before scale",
        "concept": "Clarify the source of events, target latency, updates/deletes, retention, user isolation and recovery before proposing tooling. Describe failure injection, replay and monitoring; compare a scheduled ELT to a streaming solution. Include job cost, skew, late data and privacy controls as constraints rather than assumptions.",
        "example": "const design={freshness:\"15 min\",updates:true,deletes:true,replay:true};\nconsole.log(design.updates&&design.deletes?\"CDC-aware state needed\":\"append-only may be possible\");",
        "walkthrough": "The stated requirements include updates and deletes, so a naive append-only fact table cannot represent current state correctly. CDC or equivalent reconciliation is required.",
        "exercise": "Whiteboard a ride-hailing trip data pipeline handling corrections and late cancellations; provide two alternative designs.",
        "solutionHint": "Describe stable IDs, upserts/tombstones, backfill and incident response in five minutes."
      }
    ],
    "quiz": [
      {
        "question": "Which function ranks tied salaries equally with no gaps?",
        "options": [
          "ROW_NUMBER",
          "DENSE_RANK",
          "COUNT",
          "OFFSET"
        ],
        "correct": 1,
        "explanation": "Dense rank assigns the same rank to tied values and no gaps after ties."
      },
      {
        "question": "Latest by event version can be implemented with…",
        "options": [
          "Blind append",
          "Version-comparing map/upsert",
          "Random row",
          "First record always"
        ],
        "correct": 1,
        "explanation": "Choosing the maximum version makes order less relevant."
      },
      {
        "question": "You should pick Kafka primarily because…",
        "options": [
          "It is trendy",
          "The latency, replay and event semantics require it",
          "Every job needs it",
          "It guarantees external database exactly-once"
        ],
        "correct": 1,
        "explanation": "Requirements drive architecture; exact-once scope must be understood."
      }
    ]
  }
];

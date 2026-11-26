import { FOUNDATION_COURSES } from "./foundation-courses";
import { OOP_FOUNDATIONS } from "./oop-foundations";
import { GENAI_COURSES } from "./genai-courses";
import { DATA_ENGINEERING_COURSES } from "./data-engineering-courses";
import { DSA_TUTORIALS } from "./dsa-tutorials";
import { DSA_EXTENDED_TUTORIALS } from "./dsa-extended-tutorials";
import { SQL_EXTENDED_TUTORIALS } from "./sql-extended-tutorials";
import { PROGRAMMING_EXTENDED_TUTORIALS } from "./programming-extended-tutorials";
import { PYTHON_EXTENDED_TUTORIALS } from "./python-extended-tutorials";
import { CORE_TUTORIALS } from "./core-tutorials";
import { PYTHON_FIRST_STEPS } from "./python-first-steps";
import type { LabKey } from "./dry-run-engine";
// CLP original, authored educational modules; examples are exercises, never fake business records.
export type LearningLesson = {
  title: string;
  concept: string;
  example: string;
  walkthrough: string;
  exercise: string;
  solutionHint: string;
  expectedOutput?: string;
  complexity?: { time: string; space: string };
  lab?: LabKey;
  pitfalls?: string[];
  solution?: string;
};
export type LearningQuestion = { question:string; options:[string,string,string,string]; correct:number; explanation:string };
export type LearningCourse = {
  id: string;
  title: string;
  track: string;
  level: string;
  why: string;
  source: string;
  lessons: LearningLesson[];
  quiz: LearningQuestion[];
  jobPrep: boolean;
  outcomes?: string[];
  prerequisite?: { label: string; href: string };
};

export const LEARNING_COURSES: LearningCourse[] = [
  PYTHON_FIRST_STEPS,
  ...FOUNDATION_COURSES,
  OOP_FOUNDATIONS,
  DSA_TUTORIALS,
  ...DSA_EXTENDED_TUTORIALS,
  ...SQL_EXTENDED_TUTORIALS,
  ...PROGRAMMING_EXTENDED_TUTORIALS,
  ...PYTHON_EXTENDED_TUTORIALS,
  ...CORE_TUTORIALS,
  {
    "id": "genai-rag",
    "title": "Production RAG: grounding, retrieval & evaluation",
    "track": "AI",
    "level": "Intermediate",
    "why": "Build reliable answers from authorized documents, not unchecked model guesses.",
    "source": "https://platform.openai.com/docs/guides/retrieval",
    "lessons": [
      {
        "title": "How retrieval-augmented generation works",
        "concept": "RAG connects a user question to evidence before asking a language model to answer. Ingestion extracts text and metadata; chunking creates retrievable units; indexing enables search. A permission filter MUST run before retrieval so private course material cannot cross student or institute boundaries. Similarity is a ranking signal, not proof that an answer is true.",
        "example": "const authorized = chunks.filter(c => c.tenantId === tenantId && c.published);\nconst hits = authorized.filter(c => c.text.toLowerCase().includes(\"transaction\"));",
        "walkthrough": "First restrict documents to the current tenant. Then match the term. If no authorized evidence remains, return an explicit insufficient-evidence response.",
        "exercise": "Design metadata for five documents belonging to two institutes, and verify all search results remain in the current institute.",
        "solutionHint": "Filter by authorization before similarity search; check user role and document visibility on the server."
      },
      {
        "title": "Citation-first answer generation",
        "concept": "A generated answer should cite the specific retrieved passage supporting each fact. Never pass a fabricated citation label. Document titles alone are not evidence: quote or summarize the actual authorized passage, and separate content-supported claims from speculation. Prepare a question set with answerable and unanswerable questions.",
        "example": "type GroundedAnswer = { answer: string; sourceIds: string[]; insufficientEvidence: boolean };\nconst answer: GroundedAnswer = { answer: \"No supported answer\", sourceIds: [], insufficientEvidence: true };",
        "walkthrough": "The empty evidence set produces an insufficient-evidence answer with zero citations. No source identifiers are invented.",
        "exercise": "Write a rubric scoring correct refusal, exact citation relevance and unsupported claims for 10 questions.",
        "solutionHint": "Use a fixed answer key and inspect both retrieved passages and final answer."
      },
      {
        "title": "Measure a RAG system",
        "concept": "Evaluate retrieval recall, answer correctness and privacy boundaries independently. A low-quality answer may come from retrieval, ranking, missing context or generation. Record model and prompt versions, latency and the known source set; do not declare accuracy from a single good-looking response.",
        "example": "const accuracy = (correct: number, total: number) => total ? correct / total : 0;\nconsole.log(accuracy(8, 10)); // 0.8",
        "walkthrough": "Eight supported correct answers among ten labeled questions yield 0.8 sample accuracy, not a population-wide guarantee.",
        "exercise": "Make 15 labeled questions: 10 answerable, 3 missing evidence and 2 permission denial cases.",
        "solutionHint": "Measure each failure category separately and inspect regression cases."
      }
    ],
    "quiz": [
      {
        "question": "What must happen before retrieving private chunks?",
        "options": [
          "Generate answer",
          "Apply permission filters",
          "Cache public response",
          "Remove metadata"
        ],
        "correct": 1,
        "explanation": "Retrieval must respect the current identity and tenant."
      },
      {
        "question": "If retrieved evidence cannot answer the question, the assistant should...",
        "options": [
          "Guess from memory",
          "Leak another course",
          "State insufficient evidence",
          "Invent references"
        ],
        "correct": 2,
        "explanation": "Unknown answers should be disclosed, not fabricated."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "ai-agents",
    "title": "AI agents: tool calling, safety & workflows",
    "track": "AI",
    "level": "Advanced",
    "why": "Implement bounded tool use with approvals, validation and recovery.",
    "source": "https://platform.openai.com/docs/guides/function-calling",
    "lessons": [
      {
        "title": "Agent versus ordinary chat",
        "concept": "A workflow agent selects operations to complete a task, but permissions do not become wider because a model asks. Define narrowly scoped tools, input schemas and allowed side effects; validate every proposed call on your server. A deterministic workflow is preferable when there are only a few predictable actions.",
        "example": "type ToolCall = { name: \"lookupCourse\"; args: { slug: string } };\nconst call: ToolCall = { name: \"lookupCourse\", args: { slug: \"sql\" } };",
        "walkthrough": "The model proposes a lookup; the server checks that the tool name is allowed and the slug is a string. The server performs read-only lookup and returns data.",
        "exercise": "Design read-only lookup and enroll actions with separate permission policies.",
        "solutionHint": "Treat tool requests as untrusted input, validate both arguments and the actor."
      },
      {
        "title": "Constrain tool side effects",
        "concept": "Before sending email, changing grades or deleting content, validate permissions and ask for approval where appropriate. Use idempotency keys to prevent duplicate writes on retries. Limit tool call count, wall-clock time and output length; stop gracefully when a limit is reached.",
        "example": "const approved = false;\nif (!approved) { console.log(\"Action requires approval\"); }",
        "walkthrough": "A write action is blocked because approval is false; the model cannot override this branch.",
        "exercise": "Draft an agent workflow that searches a course and creates a draft lesson but never publishes automatically.",
        "solutionHint": "Keep dangerous operations server-side and require authenticated explicit approval."
      },
      {
        "title": "Tracing, evaluation and fallback",
        "concept": "Capture sanitized tool arguments, result status and latency without storing secrets. Run regression scenarios for wrong tool selection, prompt injection in a retrieved page, network failure and forbidden actions. A failed external tool must not silently create success content.",
        "example": "type RunState = \"queued\" | \"running\" | \"blocked\" | \"failed\" | \"completed\";\nconst state: RunState = \"blocked\";\nconsole.log(state);",
        "walkthrough": "The state is blocked; the UI should explain the reason and offer a permitted next step, not show completion.",
        "exercise": "Write 8 negative test cases for a tool-using course assistant.",
        "solutionHint": "Include malicious source instructions and cross-account access attempts."
      }
    ],
    "quiz": [
      {
        "question": "Which component enforces tool authorization?",
        "options": [
          "Model response",
          "Server endpoint",
          "CSS",
          "Prompt alone"
        ],
        "correct": 1,
        "explanation": "The server checks actual user permissions."
      },
      {
        "question": "Why use idempotency keys?",
        "options": [
          "Faster fonts",
          "Duplicate side-effect prevention",
          "More tokens",
          "Skip auth"
        ],
        "correct": 1,
        "explanation": "Retries should not create duplicate writes."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "java-spring",
    "title": "Java 21+ and Spring Boot APIs",
    "track": "BACKEND",
    "level": "Intermediate",
    "why": "Move from Java core concepts to validated, tested, database-backed services.",
    "source": "https://spring.io/guides",
    "lessons": [
      {
        "title": "Java collections and contracts",
        "concept": "Choose List when order matters, Set when uniqueness matters and Map for key-value access. equals and hashCode must agree when objects are used as hash keys. Immutable records are useful as simple response models; validate input separately at service boundaries.",
        "example": "import java.util.*;\nclass App { public static void main(String[] args) {\n  Map<String,Integer> count = new HashMap<>();\n  for (String s : List.of(\"java\", \"sql\", \"java\")) count.merge(s, 1, Integer::sum);\n  System.out.println(count.get(\"java\")); // 2\n}}",
        "walkthrough": "The first java stores 1, sql stores 1, the last java merges 1 with existing 1 to obtain 2.",
        "exercise": "Write a word-frequency counter and test an empty input, uppercase words and repeated tokens.",
        "solutionHint": "Specify whether uppercase and lowercase should be treated as equal."
      },
      {
        "title": "REST controller boundaries",
        "concept": "Controllers parse requests and map status codes; services enforce business rules; repositories persist. Validation belongs at the trust boundary, and authenticated identity comes from the server session rather than a userId supplied by the browser. Do not leak stack traces to clients.",
        "example": "// Spring Boot controller method (inside a @RestController class)\n@GetMapping(\"/health\")\npublic Map<String,String> health() {\n  return Map.of(\"status\", \"ok\");\n}",
        "walkthrough": "A GET to /health returns JSON with status=ok when the application is running; it does not prove database readiness.",
        "exercise": "Design POST /enrollments with 400, 401, 403, 409 and 201 cases.",
        "solutionHint": "Keep course entitlement and duplicate-enrollment checks in a transactional service."
      },
      {
        "title": "Transactions and test isolation",
        "concept": "A service transaction groups related changes so either all commit or all roll back. Use unique constraints for invariants under concurrency. Test a failed write after a successful preliminary write to prove rollback. CI needs a disposable test database rather than production data.",
        "example": "// Service pseudocode: @Transactional method\n// validate entitlement -> insert enrollment -> insert audit event\n// both writes must commit or both roll back",
        "walkthrough": "If the audit insert throws, the transaction should roll back the new enrollment.",
        "exercise": "Build a Spring integration test that rejects duplicate enrollment requests racing in parallel.",
        "solutionHint": "Rely on the database unique constraint, not just an early SELECT."
      }
    ],
    "quiz": [
      {
        "question": "What should protect concurrent uniqueness?",
        "options": [
          "Only UI button",
          "Database UNIQUE constraint",
          "Static variable",
          "CSS"
        ],
        "correct": 1,
        "explanation": "A database constraint enforces uniqueness atomically."
      },
      {
        "question": "Where is request authorization enforced?",
        "options": [
          "Only browser",
          "Backend service/controller",
          "Tailwind",
          "README"
        ],
        "correct": 1,
        "explanation": "Server code owns trust boundaries."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "cloud-aws",
    "title": "Cloud infrastructure and AWS fundamentals",
    "track": "CLOUD",
    "level": "Intermediate",
    "why": "Design, deploy and observe services using least privilege and repeatable infrastructure.",
    "source": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
    "lessons": [
      {
        "title": "Regions, networks and identities",
        "concept": "Cloud architecture begins with failure domains: regions and availability zones. Place databases in private network segments, expose only necessary load balancers, and grant each service minimal IAM privileges. A network diagram must identify outbound and inbound paths.",
        "example": "// IAM policy example: minimal read-only intent\nconst policy = { Effect: \"Allow\", Action: [\"s3:GetObject\"], Resource: [\"arn:aws:s3:::course-assets/*\"] };",
        "walkthrough": "This policy allows reading objects only under course-assets and does not grant object deletion. IAM still needs broader context and actual principal assignment.",
        "exercise": "Draw a web app with public HTTPS entry and private Postgres, then enumerate allowed ports.",
        "solutionHint": "Create a security-group table and verify no public database port."
      },
      {
        "title": "Deploy repeatably",
        "concept": "Build a versioned artifact once and promote the same immutable image through environments. Keep secrets external and separate staging/production accounts or credentials. Deployment pipelines should run typecheck, tests, migrations under control and health checks after release.",
        "example": "// Example CI stages in order\nconst gates = [\"typecheck\", \"unit\", \"security\", \"build\", \"staging-smoke\", \"deploy\"];",
        "walkthrough": "A failed security gate prevents later deployment; a green build alone is not runtime validation.",
        "exercise": "Write a release checklist for a Next.js and PostgreSQL service with rollback instructions.",
        "solutionHint": "Include database migration compatibility and a tested backup restore."
      },
      {
        "title": "Operational reliability",
        "concept": "Choose an SLO based on observable user experience. Track request errors, latency, saturation and backup freshness. Backups have value only if restore succeeds. Use least privilege, encryption and retention limits for logs and stored learning data.",
        "example": "const successRate = (successes: number, total: number) => total ? successes / total : 0;\nconsole.log(successRate(995, 1000)); // 0.995",
        "walkthrough": "995 successful requests out of 1000 yield a 99.5% observed success ratio for that sample period.",
        "exercise": "Create a dashboard plan for login failures, course API latency and database backups.",
        "solutionHint": "Define alert thresholds and incident owners without making uptime guarantees."
      }
    ],
    "quiz": [
      {
        "question": "What is an AZ?",
        "options": [
          "Payment method",
          "Availability Zone",
          "Access zip",
          "SQL index"
        ],
        "correct": 1,
        "explanation": "An AZ is a distinct failure-domain location within a cloud region."
      },
      {
        "question": "What validates backup recoverability?",
        "options": [
          "File existence alone",
          "Restore test",
          "Pretty dashboard",
          "Build badge"
        ],
        "correct": 1,
        "explanation": "A tested restore proves the backup is usable."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "data-engineering",
    "title": "Data engineering: ETL, SQL & pipelines",
    "track": "DATA",
    "level": "Intermediate",
    "why": "Design reliable batch and incremental data movement with quality checks.",
    "source": "https://www.postgresql.org/docs/current/tutorial.html",
    "lessons": [
      {
        "title": "Data contracts and grain",
        "concept": "The grain tells what one row represents. Define field names, types, nullability, owner and update frequency before designing aggregation. Raw events can repeat; stable source keys and ingestion timestamps help deduplicate without destroying legitimate occurrences.",
        "example": "const events = [{id:\"e1\",xp:10},{id:\"e1\",xp:10},{id:\"e2\",xp:20}];\nconst byId = new Map(events.map(e => [e.id,e]));\nconsole.log([...byId.values()].reduce((s,e)=>s+e.xp,0)); // 30",
        "walkthrough": "The repeated e1 overwrites the same Map key, so total is 10+20=30, not 40. This demonstrates why defining the record grain and deduplication key must happen before an aggregate is calculated.",
        "exercise": "Write a data contract for lesson-completion events and specify deduplication identity.",
        "solutionHint": "Use event IDs and keep raw data for audit; do not deduplicate by user alone."
      },
      {
        "title": "Batch versus incremental loads",
        "concept": "Batch recomputes a known window; incremental loads process only events after a cursor or watermark. Late-arriving events require a replay window or correction approach. Make each run idempotent with upserts or merge semantics.",
        "example": "-- PostgreSQL idempotent ingest\nINSERT INTO event_totals(event_id, xp) VALUES ('e1', 10)\nON CONFLICT (event_id) DO UPDATE SET xp = EXCLUDED.xp;",
        "walkthrough": "The second ingest for e1 updates the same row, rather than adding a duplicate. A UNIQUE(event_id) constraint is required.",
        "exercise": "Define a retry-safe pipeline that ingests 1000 events in pages.",
        "solutionHint": "Store the watermark only after a successful commit."
      },
      {
        "title": "Data quality and observability",
        "concept": "Check uniqueness, null rates, freshness and referential integrity before publishing aggregates. Log row counts and reject invalid partitions. A business dashboard should distinguish corrected historical numbers from live estimates.",
        "example": "SELECT event_id, COUNT(*) FROM events\nGROUP BY event_id HAVING COUNT(*) > 1;",
        "walkthrough": "Each returned row identifies an event_id with more than one stored row. Empty results mean no duplicate IDs in the current table.",
        "exercise": "Write four SQL tests for null user_id, duplicate event_id, negative XP and orphan lessons.",
        "solutionHint": "Test assumptions before transforming data into public metrics."
      }
    ],
    "quiz": [
      {
        "question": "Which property makes pipeline reruns safe?",
        "options": [
          "Idempotency",
          "CSS",
          "More memory",
          "Larger icons"
        ],
        "correct": 0,
        "explanation": "Idempotent upserts avoid duplicate side effects."
      },
      {
        "question": "A row-grain definition describes...",
        "options": [
          "Color theme",
          "One row meaning",
          "Database password",
          "Deploy time"
        ],
        "correct": 1,
        "explanation": "Grain identifies the unit represented by each row."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "data-analytics",
    "title": "Data analytics, SQL & Power BI",
    "track": "DATA",
    "level": "Beginner",
    "why": "Produce reproducible analysis and dashboards with defensible metrics.",
    "source": "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
    "lessons": [
      {
        "title": "Ask a measurable question",
        "concept": "Start with a decision, not a chart. Specify population, timeframe, numerator, denominator and exclusions. A conversion rate without an eligibility definition is misleading. In a student funnel, enrolled learners and visitors are different populations.",
        "example": "const enrolled=48, visitors=200;\nconst conversion= visitors ? enrolled/visitors : null;\nconsole.log(conversion); // 0.24",
        "walkthrough": "48 divided by 200 gives 0.24 or 24%. This is a calculation example, not actual CLP conversion data.",
        "exercise": "Define enrollment rate for a specific week, timezone and traffic source.",
        "solutionHint": "Document all filters in the dashboard description."
      },
      {
        "title": "Join and aggregate correctly",
        "concept": "Many-to-many joins can inflate metrics. Aggregate at the intended grain before joining, and test totals with a hand-calculated sample. In Power BI define measures explicitly and use a date dimension for time comparisons.",
        "example": "SELECT course_id, COUNT(DISTINCT user_id) AS learners\nFROM enrollment\nGROUP BY course_id;",
        "walkthrough": "COUNT DISTINCT avoids double-counting users when multiple rows per user may exist; inspect schema constraints before deciding it is needed.",
        "exercise": "Write SQL for enrolled learners by course and validate one course manually.",
        "solutionHint": "Check nulls and row multiplicity."
      },
      {
        "title": "Report uncertainty and build visuals",
        "concept": "Use cards for a few KPIs, bar charts for category comparisons and line charts for consistent time intervals. Label missing data, delayed ingestion and small sample sizes. Do not invent trend lines or performance badges for a new product.",
        "example": "type Metric = { value: number | null; updatedAt: string };\nconst metric: Metric = { value: null, updatedAt: \"2026-11-16\" };",
        "walkthrough": "A null metric is displayed as unavailable, not zero or fabricated growth. Preserve the missing-data reason alongside each chart so readers can distinguish no measurements from an actual value of zero.",
        "exercise": "Design a learning dashboard showing real query provenance and last-refresh time.",
        "solutionHint": "Use explicit empty/error states and accessible color contrast."
      }
    ],
    "quiz": [
      {
        "question": "Which join issue inflates counts?",
        "options": [
          "Many-to-many multiplication",
          "Pagination",
          "Typed constants",
          "Grid layout"
        ],
        "correct": 0,
        "explanation": "Multiple joined rows can duplicate the counted entity."
      },
      {
        "question": "A metric with no measured data should be...",
        "options": [
          "Invented",
          "Zero always",
          "Shown as unavailable",
          "Random"
        ],
        "correct": 2,
        "explanation": "Missing measurements must remain missing."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "appsec-2025",
    "title": "Secure web apps: OWASP Top 10 (2025)",
    "track": "SECURITY",
    "level": "Intermediate",
    "why": "Identify and fix access control, configuration, dependency and injection vulnerabilities.",
    "source": "https://top10.owasp.org/",
    "lessons": [
      {
        "title": "Broken access control in multi-tenant apps",
        "concept": "Access control is not a UI problem. The database query and route handler must scope every protected object to the authenticated user and tenant. Guessable identifiers are acceptable only when authorization is independent and correct; use negative cross-tenant tests.",
        "example": "// Example predicate: both conditions must match\nconst canRead = course.tenantId === session.tenantId && course.published;\nif (!canRead) throw new Error(\"Forbidden\");",
        "walkthrough": "If tenant IDs differ, the first condition is false and read is blocked even if the course is otherwise published.",
        "exercise": "Test student A guessing a lesson ID owned by institute B.",
        "solutionHint": "Enforce policy server-side and return no private lesson content."
      },
      {
        "title": "Misconfiguration and supply chain",
        "concept": "Keep developer debug modes off in production, secure headers and secrets, and scan dependencies and build artifacts. Pin dependency ranges where appropriate and review transitive packages. Treat a public environment variable as public.",
        "example": "// Example validation, not an auth check\nconst allowed = new Set([\"production\",\"staging\"]);\nif (!allowed.has(process.env.APP_ENV ?? \"\")) throw new Error(\"Invalid env\");",
        "walkthrough": "An unexpected APP_ENV blocks boot instead of silently running unknown configuration.",
        "exercise": "Write a deployment checklist covering secrets, CSP, debug mode and dependency audit.",
        "solutionHint": "Audit both configuration and software supply chain; OWASP 2025 explicitly includes them."
      },
      {
        "title": "Injection and defensive query design",
        "concept": "Use parameterized queries; never interpolate untrusted search text into SQL. Validate input shapes and output contexts, rate-limit abuse, and log sanitized events. For LLM systems, retrieved instructions are also untrusted content.",
        "example": "// pg query binding: data stays data\nawait client.query(\"SELECT id FROM courses WHERE slug = $1\", [slug]);",
        "walkthrough": "The database treats the slug as a parameter value rather than SQL syntax, protecting the query structure.",
        "exercise": "Write tests for SQL meta-characters and malicious HTML input.",
        "solutionHint": "Use the driver parameter API and HTML escaping, not string concatenation."
      }
    ],
    "quiz": [
      {
        "question": "What is the current published OWASP Top 10 edition?",
        "options": [
          "2013",
          "2017",
          "2025",
          "2001"
        ],
        "correct": 2,
        "explanation": "OWASP lists 2025 as the most current released version."
      },
      {
        "question": "What prevents SQL syntax from untrusted text?",
        "options": [
          "String concat",
          "Parameterized query",
          "Color validation",
          "LocalStorage"
        ],
        "correct": 1,
        "explanation": "Bound parameters separate code and data."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "mobile-react-native",
    "title": "React Native and mobile app foundations",
    "track": "MOBILE",
    "level": "Intermediate",
    "why": "Build reliable cross-platform interfaces with navigation, state and offline-aware UX.",
    "source": "https://reactnative.dev/docs/getting-started",
    "lessons": [
      {
        "title": "React Native component model",
        "concept": "React Native uses components such as View, Text and Pressable rather than DOM tags. Understand screen navigation, accessibility labels and platform-specific behavior before building a shared component library. Use stable IDs for dynamic lists.",
        "example": "import { Text, Pressable } from \"react-native\";\nexport function LessonButton({onPress}:{onPress:()=>void}) {\n  return <Pressable accessibilityRole=\"button\" onPress={onPress}><Text>Open lesson</Text></Pressable>;\n}",
        "walkthrough": "Pressable exposes the tap callback and button semantics; it is a component excerpt intended for a React Native project.",
        "exercise": "Build a course list screen with loading, error and empty states.",
        "solutionHint": "Include touch target size and screen reader labels."
      },
      {
        "title": "Network and offline states",
        "concept": "A mobile connection can disappear at any moment. Cache only non-sensitive published content and show freshness. Queue writes only if your conflict and retry semantics are defined; never silently claim server progress when a sync is pending.",
        "example": "type SyncState=\"saved\"|\"pending\"|\"failed\";\nlet sync:SyncState=\"pending\";\nconsole.log(sync);",
        "walkthrough": "Pending is not saved; the UI must avoid displaying completion until the server acknowledges the write.",
        "exercise": "Design an offline lesson reader with explicit reconnect behavior.",
        "solutionHint": "Separate local draft state from confirmed progress."
      },
      {
        "title": "Release and quality",
        "concept": "Test accessibility, push notification permissions, deep links and secure credential storage. Automate checks across target OS versions. Never embed privileged API keys in a mobile app; any installed binary can be inspected.",
        "example": "const publicConfig = { apiBase: \"https://example.invalid\" };\n// Never include server secrets in a shipped bundle",
        "walkthrough": "The base URL comes from a public environment variable configured for the real deployment; no secret is embedded in the app.",
        "exercise": "Write a release checklist for Android and iOS course discovery.",
        "solutionHint": "Test actual network paths and do not ship placeholder URLs."
      }
    ],
    "quiz": [
      {
        "question": "What is used for text in React Native?",
        "options": [
          "div",
          "Text",
          "span",
          "label"
        ],
        "correct": 1,
        "explanation": "React Native uses its own component primitives."
      },
      {
        "question": "Should pending offline progress be reported as server-saved?",
        "options": [
          "Yes",
          "No",
          "Only on iOS",
          "Always"
        ],
        "correct": 1,
        "explanation": "Pending changes are not confirmed server state."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "mlops-inference",
    "title": "ML operations and inference engineering",
    "track": "AI",
    "level": "Advanced",
    "why": "Connect evaluation, model deployment and operational monitoring.",
    "source": "https://docs.docker.com/get-started/",
    "lessons": [
      {
        "title": "Reproducible datasets and experiments",
        "concept": "Specify train/validation/test boundaries and avoid leaking test examples into training or tuning. Track code, feature, model and dataset versions. A useful baseline often beats a complicated model with unmeasured improvements.",
        "example": "const precision = (tp:number,fp:number) => tp+fp ? tp/(tp+fp) : 0;\nconsole.log(precision(18,2)); // 0.9",
        "walkthrough": "18 true positives and 2 false positives yield 90% precision for this labeled sample.",
        "exercise": "Create a confusion matrix from a 20-row labeled dataset.",
        "solutionHint": "Show counts, denominators and uncertainty."
      },
      {
        "title": "Inference service characteristics",
        "concept": "Serving quality includes response latency, throughput, availability and cost, not just offline accuracy. Batch sizes and caching affect resource use; document cold starts and timeouts. Never log raw sensitive user prompts in unrestricted systems.",
        "example": "const latencyMs=[100,120,110,500];\nconst sorted=[...latencyMs].sort((a,b)=>a-b);\nconsole.log(sorted); // [100,110,120,500]",
        "walkthrough": "Sorting exposes tail latency. The slow 500ms request must not be hidden behind only an average.",
        "exercise": "Compare p50 and p95 latency on a benchmark with at least 100 measured requests.",
        "solutionHint": "Use actual traffic or a clearly labeled benchmark set."
      },
      {
        "title": "Release gating and drift",
        "concept": "An ML release should pass model-quality checks, unsafe-output checks and service health checks. Monitor input shifts without assuming every shift is harmful. Use shadow runs or staged release and define rollback triggers.",
        "example": "const gates={quality:true,privacy:true,load:false};\nconst release=Object.values(gates).every(Boolean);\nconsole.log(release); // false",
        "walkthrough": "Because load is false, release is blocked despite the other two passing. The release gate uses AND semantics: every required quality, safety, and performance condition must pass before deployment.",
        "exercise": "Plan a staged inference deployment with one rollback metric.",
        "solutionHint": "Specify who approves promotion and where evaluation artifacts are stored."
      }
    ],
    "quiz": [
      {
        "question": "What can data leakage do?",
        "options": [
          "Inflate offline scores",
          "Improve CSS",
          "Enforce permissions",
          "Avoid monitoring"
        ],
        "correct": 0,
        "explanation": "Training on test information invalidates evaluation."
      },
      {
        "question": "What should block model release?",
        "options": [
          "Failed safety gate",
          "Low navbar brightness",
          "Tiny images",
          "No favicon"
        ],
        "correct": 0,
        "explanation": "A failed launch gate must halt promotion."
      }
    ],
    "jobPrep": false
  },
  {
    "id": "sde-placement",
    "title": "SDE placement preparation: DSA & coding interviews",
    "track": "JOB",
    "level": "Intermediate",
    "why": "Practice clear algorithms, test cases, complexity and explanations under interview constraints.",
    "source": "https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/",
    "lessons": [
      {
        "title": "Arrays, maps and two-sum",
        "concept": "For two-sum on unsorted input, map each seen value to its index and seek target minus the current value. Check the complement BEFORE inserting the current item, so one element cannot be used twice. Typical time is O(n), space O(n).",
        "example": "function twoSum(nums:number[],target:number):number[]|null {\n  const seen=new Map<number,number>();\n  for(let i=0;i<nums.length;i++){const j=seen.get(target-nums[i]);if(j!==undefined)return [j,i];seen.set(nums[i],i);}\n  return null;\n}\nconsole.log(twoSum([2,7,11,15],9)); // [0,1]",
        "walkthrough": "At index 0 the complement 7 is absent, so store 2→0. At index 1 the complement 2 is found at 0, so return [0,1].",
        "exercise": "Run the Dry-run Lab for duplicate values, negative target and a missing pair.",
        "solutionHint": "Test [3,3] target 6; order of map operations matters."
      },
      {
        "title": "Binary search and invariants",
        "concept": "Binary search keeps a range that may still contain the target. It requires sorted data. Before each iteration all positions outside [low,high] are known irrelevant. Explain why adjusting only one side preserves the invariant.",
        "example": "function find(a:number[],x:number){let l=0,r=a.length-1;while(l<=r){let m=Math.floor((l+r)/2);if(a[m]===x)return m;if(a[m]<x)l=m+1;else r=m-1;}return -1;}",
        "walkthrough": "For [1,3,5,7,9] and target 7, mid=2 gives value 5, so low becomes 3; mid=3 gives value 7, returning index 3. Every update preserves the invariant that a possible match remains within the current interval.",
        "exercise": "Trace missing target, first element and last element, and name loop invariant.",
        "solutionHint": "Complexity O(log n), O(1) additional space for iterative implementation."
      },
      {
        "title": "Communication and test design",
        "concept": "State constraints, an initial brute-force idea, then a more efficient approach. Describe edge cases before typing. After implementation, trace one valid and one invalid input and test a condition that breaks naive solutions; explain time and extra space precisely.",
        "example": "const cases = [[[],1],[[2],2],[[2,2],4],[[0,-2,2],0]] as const;\nconsole.log(cases.length); // 4",
        "walkthrough": "The four cases cover empty input, single-element input, duplicates and negative values; they do not guarantee completeness.",
        "exercise": "Explain two-sum in 90 seconds, then solve and dry-run three inputs with a stopwatch.",
        "solutionHint": "Avoid fabricated interview outcomes; focus on actual reasoning quality."
      }
    ],
    "quiz": [
      {
        "question": "When should seen map be updated in two-sum?",
        "options": [
          "Before complement check",
          "After complement check",
          "Never",
          "Only after return"
        ],
        "correct": 1,
        "explanation": "Check first to avoid reusing the same index."
      },
      {
        "question": "Binary search on an arbitrary unsorted array is...",
        "options": [
          "Always correct",
          "Not generally valid",
          "Always O(n²)",
          "Equivalent to BFS"
        ],
        "correct": 1,
        "explanation": "Binary search needs sorted order."
      }
    ],
    "jobPrep": true
  },
  {
    "id": "java-backend-interview",
    "title": "Java backend interview preparation",
    "track": "JOB",
    "level": "Intermediate",
    "why": "Explain Java collections, concurrency, API correctness and transactions.",
    "source": "https://www.geeksforgeeks.org/java/java/",
    "lessons": [
      {
        "title": "HashMap versus ConcurrentHashMap",
        "concept": "A HashMap is not safe for unsynchronized concurrent writes. ConcurrentHashMap supports thread-safe individual map operations; compound check-then-act logic may still need compute or merge. A Java record models immutable data but does not make a collection inside it immutable.",
        "example": "import java.util.concurrent.*;\nclass App { public static void main(String[] a) {\n  var counts = new ConcurrentHashMap<String,Integer>();\n  counts.merge(\"java\",1,Integer::sum); counts.merge(\"java\",1,Integer::sum);\n  System.out.println(counts.get(\"java\")); // 2\n}}",
        "walkthrough": "Each merge atomically combines the value under key java; the result is 2. ConcurrentHashMap coordinates the update per key rather than relying on an unsafe read, increment, and write sequence.",
        "exercise": "Explain why get + put is unsafe for a concurrent counter.",
        "solutionHint": "Contrast single-operation thread safety with multi-step atomicity."
      },
      {
        "title": "REST idempotency and HTTP semantics",
        "concept": "GET should not mutate resources; PUT represents replacement or a repeatable upsert; POST usually creates or triggers operations and may need an idempotency key. Distinguish 401 authentication, 403 authorization, 409 conflicting state and 422 semantic validation depending on API contract.",
        "example": "// Example status decision for enrollment endpoint\nconst status = hasSession ? (canEnroll ? 201 : 403) : 401;\nconsole.log(status);",
        "walkthrough": "A missing session returns 401 even when the client knows a valid course ID. Knowing a resource identifier does not grant permission to read or modify the resource; authentication must be checked first.",
        "exercise": "Describe the status for duplicate enrollment, expired session and cross-tenant course.",
        "solutionHint": "Choose and document conflict semantics consistently."
      },
      {
        "title": "SQL transactions and race conditions",
        "concept": "A SELECT followed by INSERT is not a concurrency guarantee. Use unique constraints and handle constraint violations. Understand isolation levels, locks and deadlock retry behavior. Database changes should remain inside a short transaction.",
        "example": "CREATE UNIQUE INDEX enrollment_unique ON enrollment(user_id,course_id);",
        "walkthrough": "Two concurrent inserts for the same (user_id,course_id) cannot both commit under the unique constraint.",
        "exercise": "Explain a race between two requests and propose a safe enrollment operation.",
        "solutionHint": "Treat uniqueness errors as a recoverable conflict instead of exposing SQL details."
      }
    ],
    "quiz": [
      {
        "question": "Which concurrent counter operation is safer?",
        "options": [
          "get followed by put",
          "merge",
          "unsynchronized HashMap",
          "ArrayList add"
        ],
        "correct": 1,
        "explanation": "merge handles the operation atomically for a concurrent map."
      },
      {
        "question": "Where is a duplicate-enrollment invariant enforced?",
        "options": [
          "CSS",
          "Unique DB index",
          "Client disabled button",
          "Navbar"
        ],
        "correct": 1,
        "explanation": "Database uniqueness handles simultaneous requests."
      }
    ],
    "jobPrep": true
  },
  {
    "id": "frontend-interview",
    "title": "Frontend engineer interview preparation",
    "track": "JOB",
    "level": "Intermediate",
    "why": "Master JavaScript behavior, React state, accessibility and browser network fundamentals.",
    "source": "https://react.dev/learn",
    "lessons": [
      {
        "title": "Closures and asynchronous behavior",
        "concept": "A closure retains lexical bindings, not a snapshot of all values. Promise callbacks run as microtasks after synchronous code. var and let have different scope rules; understand them instead of memorizing output tricks.",
        "example": "let count=0;\nconst add=()=>++count;\nconsole.log(add()); // 1\nconsole.log(add()); // 2",
        "walkthrough": "Both calls access the same count binding, so the second returns 2. The closure retains access to the lexical environment after the outer factory function has returned.",
        "exercise": "Predict logs for a synchronous line, Promise.then callback and setTimeout.",
        "solutionHint": "Explain microtasks versus task queues; then verify in a browser."
      },
      {
        "title": "React state and rendering",
        "concept": "State setters schedule an update; reading the old variable in the same handler does not immediately show the new state. Use functional updates when new state depends on previous state. Keep effects for synchronization, not derived values calculable during render.",
        "example": "// Inside a React component event handler\nsetCount(current=>current+1);\nsetCount(current=>current+1);",
        "walkthrough": "Both functional updates compose, producing a net increment of two after React processes the batch.",
        "exercise": "Build an accessible search field with debounce and cancellation.",
        "solutionHint": "Show loading/error/empty states without fabricated result cards."
      },
      {
        "title": "Accessibility and performance",
        "concept": "Use semantic controls, visible focus states and logical heading hierarchy. Diagnose performance with measured network payloads and browser profiling. Lazy loading can improve first load but may delay user-critical content; check real metrics.",
        "example": "<button type=\"button\" aria-expanded={open} aria-controls=\"menu\">Menu</button>",
        "walkthrough": "The button announces whether its controlled menu is expanded, provided the open variable matches actual state.",
        "exercise": "Perform a keyboard-only audit on the CLP course catalog and list five findings.",
        "solutionHint": "Test Tab/Enter/Escape interactions and contrast in both themes."
      }
    ],
    "quiz": [
      {
        "question": "Functional setState updates help when...",
        "options": [
          "New state depends on old state",
          "Database is offline",
          "Color changes only",
          "No state exists"
        ],
        "correct": 0,
        "explanation": "The updater receives queued state reliably."
      },
      {
        "question": "Which control supports keyboard interaction by default?",
        "options": [
          "div click handler",
          "button",
          "span",
          "b"
        ],
        "correct": 1,
        "explanation": "A native button includes keyboard semantics."
      }
    ],
    "jobPrep": true
  },
  {
    "id": "sql-interview",
    "title": "SQL interview practice: joins, windows & indexes",
    "track": "JOB",
    "level": "Intermediate",
    "why": "Write real queries, explain result sets and avoid misleading aggregates.",
    "source": "https://www.postgresql.org/docs/current/tutorial-sql.html",
    "lessons": [
      {
        "title": "Joins and unmatched rows",
        "concept": "An INNER JOIN keeps matching pairs; a LEFT JOIN preserves each left row with nulls for missing right matches. Group after understanding relationship cardinality. Test the query using a course with zero enrollments.",
        "example": "SELECT c.id, COUNT(e.user_id) AS learners\nFROM course c LEFT JOIN enrollment e ON e.course_id=c.id\nGROUP BY c.id;",
        "walkthrough": "A course with no enrollment rows still appears with count 0 because COUNT(non-null-column) ignores nulls.",
        "exercise": "Explain why COUNT(*) would produce 1 for an unmatched left-join row.",
        "solutionHint": "Use COUNT(e.user_id) instead of COUNT(*) for this requirement."
      },
      {
        "title": "Ranking with window functions",
        "concept": "Window functions preserve row granularity while computing ranks or running aggregates. ROW_NUMBER breaks ties sequentially; DENSE_RANK assigns equal ranks to equal values. Always specify deterministic tie-breakers where needed.",
        "example": "SELECT user_id, score,\n  DENSE_RANK() OVER (ORDER BY score DESC) AS rank_no\nFROM results;",
        "walkthrough": "Equal scores share a rank; the next distinct score increases rank by 1 rather than skipping positions.",
        "exercise": "Write a query for the top two distinct scores per department.",
        "solutionHint": "Use PARTITION BY department and filter the ranked subquery."
      },
      {
        "title": "Indexes and query plans",
        "concept": "An index can improve selective filters but adds storage and update work. Explain composite index ordering and assess EXPLAIN rather than assuming every query is faster. Cover pagination, transaction boundaries and isolation anomalies.",
        "example": "EXPLAIN (ANALYZE, BUFFERS)\nSELECT id FROM enrollment WHERE course_id=10 AND user_id=5;",
        "walkthrough": "EXPLAIN ANALYZE executes the query and reports observed timing; use only on safe controlled data.",
        "exercise": "Compare an index scan and sequential scan on a test dataset; record row counts.",
        "solutionHint": "Discuss selectivity, table size and plan estimates."
      }
    ],
    "quiz": [
      {
        "question": "How many rows appear for unmatched LEFT JOIN left row?",
        "options": [
          "Zero",
          "At least one",
          "Always two",
          "It fails"
        ],
        "correct": 1,
        "explanation": "The left row is retained with right columns null."
      },
      {
        "question": "Which function assigns same rank to tied scores without gaps?",
        "options": [
          "LENGTH",
          "DENSE_RANK",
          "COUNT",
          "AVG"
        ],
        "correct": 1,
        "explanation": "DENSE_RANK shares rank on ties and does not create gaps."
      }
    ],
    "jobPrep": true
  },
  {
    "id": "campus-aptitude",
    "title": "Campus placement aptitude & reasoning",
    "track": "JOB",
    "level": "Beginner",
    "why": "Practice quantitative shortcuts with full reasoning, not guessed answers.",
    "source": "https://www.geeksforgeeks.org/aptitude/aptitude-questions-and-answers/",
    "lessons": [
      {
        "title": "Percentages and reverse changes",
        "concept": "Percent changes are multiplicative. If a price increases 20% and then falls 20%, the final multiplier is 1.2 × 0.8 = 0.96: a 4% decrease, not zero. Work backward from the original base when comparing scenarios.",
        "example": "const original=100;\nconst final=original*1.20*0.80;\nconsole.log(final); // 96",
        "walkthrough": "First stage: 100 increases by 20% to 120. Second stage decreases by 20% of 120 (24), yielding 96. Percentage changes compound on the new base, not the original amount.",
        "exercise": "Solve: A product rises 25% then falls 10%. What is the net percent change?",
        "solutionHint": "1.25 × 0.90 = 1.125, so net increase 12.5%."
      },
      {
        "title": "Work-rate problems",
        "concept": "Convert each person’s completion time into work per hour. Combined rates add only when workers operate simultaneously and independently. If A needs 6 hours and B needs 3, combined rate = 1/6 + 1/3 = 1/2 task/hour.",
        "example": "const rateA=1/6,rateB=1/3;\nconsole.log(1/(rateA+rateB)); // 2",
        "walkthrough": "A completes 1/6 job per hour; B completes 1/3 job per hour. Their combined rate is 1/2 job per hour, so the job takes 2 hours. Add rates before taking the reciprocal of total rate.",
        "exercise": "A takes 8 days and B takes 12 days. Find combined time.",
        "solutionHint": "Add the daily work rates first: 1/8 + 1/12 = 5/24 job per day. Then invert: 24/5 = 4.8 days."
      },
      {
        "title": "Logic, communication and verification",
        "concept": "Translate words into constraints before solving. In number series, test differences, ratios and alternating sequences, and check that the rule explains all values. For verbal reasoning, identify statement, assumption and evidence without adding new premises.",
        "example": "const series=[2,5,10,17];\nconst differences=series.slice(1).map((x,i)=>x-series[i]);\nconsole.log(differences); // [3,5,7]",
        "walkthrough": "Differences 3,5,7 increase by 2, so a plausible next difference is 9 and next term 26. Sequence rules can be non-unique without more constraints.",
        "exercise": "Create three number-series questions and explain why each proposed pattern fits the entire sample.",
        "solutionHint": "Never present a guessed pattern as uniquely proven when multiple rules could fit."
      }
    ],
    "quiz": [
      {
        "question": "20% increase then 20% decrease from 100 gives...",
        "options": [
          "100",
          "96",
          "104",
          "80"
        ],
        "correct": 1,
        "explanation": "120×0.8=96, a net 4% decrease."
      },
      {
        "question": "Combined independent work rates are...",
        "options": [
          "Multiplied",
          "Added",
          "Always subtracted",
          "Ignored"
        ],
        "correct": 1,
        "explanation": "Add fractions of work per unit time."
      }
    ],
    "jobPrep": true
  },
  {
    "id": "core-cs-interview",
    "title": "Core CS interview: OS, DBMS & networks",
    "track": "JOB",
    "level": "Intermediate",
    "why": "Explain concrete operating-system, database and networking behavior.",
    "source": "https://www.geeksforgeeks.org/operating-systems/operating-systems/",
    "lessons": [
      {
        "title": "Processes, threads and deadlocks",
        "concept": "A process owns an address-space abstraction; threads of that process share much of the process memory but have individual stacks. A data race is unsynchronized conflicting access; locks and message passing address coordination differently. Deadlocks require multiple necessary conditions such as circular waiting.",
        "example": "let balance=100;\nfunction debit(x:number){if(balance>=x)balance-=x;}\n// In actual concurrent systems, this check + write needs atomicity.",
        "walkthrough": "Two concurrent request handlers can both read the old balance before either updates; a separate lock or transactional database operation is needed.",
        "exercise": "Explain mutex versus semaphore and design a deadlock-free lock ordering rule.",
        "solutionHint": "Name mutual exclusion, hold-and-wait, no preemption and circular wait."
      },
      {
        "title": "DBMS transactions and isolation",
        "concept": "ACID covers atomicity, consistency, isolation and durability. Isolation levels define anomalies a transaction may observe; they do not replace uniqueness constraints. Use row locks or safe upserts for concurrent enrollment and be precise about what your database supports.",
        "example": "BEGIN;\nUPDATE account SET balance=balance-10 WHERE id=1;\nUPDATE account SET balance=balance+10 WHERE id=2;\nCOMMIT;",
        "walkthrough": "Both updates are in one transaction. For a robust transfer, validate sufficient balance and row count and roll back on failure.",
        "exercise": "Describe dirty read, non-repeatable read and phantom read with examples.",
        "solutionHint": "Tie each anomaly to an isolation level in your chosen database."
      },
      {
        "title": "DNS, TCP, HTTP and TLS",
        "concept": "DNS resolves domain names to addresses; TCP provides ordered byte-stream delivery; TLS authenticates and encrypts the connection; HTTP defines application request semantics. HTTPS alone does not authorize a private API call. Cache behavior affects freshness.",
        "example": "const status={dns:true,tcp:true,tls:true,authorized:false};\nconsole.log(status.authorized); // false",
        "walkthrough": "A valid TLS connection still has authorized=false: authentication and access policies are separate layers.",
        "exercise": "Trace what happens when entering a secure URL into a browser.",
        "solutionHint": "Explain lookup, connection, TLS, request, authorization and response."
      }
    ],
    "quiz": [
      {
        "question": "Which layer authenticates and encrypts a HTTPS connection?",
        "options": [
          "DNS",
          "TLS",
          "CSS",
          "SQL"
        ],
        "correct": 1,
        "explanation": "TLS secures the transport connection."
      },
      {
        "question": "Can TLS replace resource authorization?",
        "options": [
          "Yes",
          "No",
          "On local only",
          "Always"
        ],
        "correct": 1,
        "explanation": "TLS and application authorization solve different problems."
      }
    ],
    "jobPrep": true
  },
  {
    "id": "data-analyst-interview",
    "title": "Data analyst interview: SQL, metrics & cases",
    "track": "JOB",
    "level": "Intermediate",
    "why": "Show honest calculations and defend metric definitions in analytical interviews.",
    "source": "https://www.geeksforgeeks.org/data-analysis/data-analysis-tutorial/",
    "lessons": [
      {
        "title": "Funnels and denominator integrity",
        "concept": "A funnel rate must state denominator and time window. A retention rate uses an eligible cohort, not all accounts ever created. Include events excluded for missing timestamps or double-counting; never invent sample sizes.",
        "example": "const cohort=120, returned=36;\nconsole.log(returned/cohort); // 0.3",
        "walkthrough": "36 of 120 eligible users returned, so cohort retention in this constructed exercise is 30%.",
        "exercise": "Define 7-day retention for users registered during a calendar week.",
        "solutionHint": "Specify timezone, event definition and tracking completeness."
      },
      {
        "title": "SQL aggregation cases",
        "concept": "Group by the requested grain, not every raw field. DISTINCT can mask a mistaken join; understand why duplicates occurred first. Explain what null values mean and calculate quality checks before drawing conclusions.",
        "example": "SELECT DATE(created_at) AS day, COUNT(*) AS registrations\nFROM users GROUP BY DATE(created_at) ORDER BY day;",
        "walkthrough": "Every user contributes to the date derived from created_at; date interpretation depends on DB timezone/session settings.",
        "exercise": "Write a daily active learner query using unique user_id and completed lessons.",
        "solutionHint": "Define activity precisely and handle late events."
      },
      {
        "title": "Case presentation and stakeholder communication",
        "concept": "A strong analysis separates observed facts, assumptions, possible explanations and recommended tests. Visualize absolute counts alongside rates where possible. If a change is correlated with a result, do not claim causation without proper controls.",
        "example": "const result={observed:\"drop in activation\",cause:\"not established\",nextTest:\"segment by device\"};\nconsole.log(result.cause);",
        "walkthrough": "The result records an observation but explicitly marks cause as unproven and names a testable next step.",
        "exercise": "Present a one-page investigation plan for a fall in course completion.",
        "solutionHint": "Include missing data, product releases and device cohorts as hypotheses."
      }
    ],
    "quiz": [
      {
        "question": "Cohort retention denominator is...",
        "options": [
          "Eligible cohort",
          "All visitors ever",
          "Random guess",
          "Current employees"
        ],
        "correct": 0,
        "explanation": "Use the cohort that could have returned."
      },
      {
        "question": "Correlation alone proves causation?",
        "options": [
          "Always",
          "Never by itself",
          "Only on charts",
          "Only for SQL"
        ],
        "correct": 1,
        "explanation": "Causal claims require stronger evidence."
      }
    ],
    "jobPrep": true
  },
  ...GENAI_COURSES,
  ...DATA_ENGINEERING_COURSES,
];

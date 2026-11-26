import { DATA_ENGINEERING_ROADMAPS } from "./data-engineering-roadmaps";
// Original CLP roadmap milestones, editorial update 16 Nov 2026. Not job-market forecasts.
export type RoadmapPhase={title:string;learn:string;build:string;done:string};
export type CareerRoadmap={id:string;title:string;role:string;level:string;summary:string;linkedCourse:string;source:string;updated:string;phases:RoadmapPhase[]};

export const CAREER_ROADMAPS: CareerRoadmap[] = [
  {
    "id": "frontend",
    "title": "Frontend engineer 2026",
    "role": "Web",
    "level": "Beginner → Job-ready",
    "summary": "Modern accessible frontend: platform fundamentals before framework tricks.",
    "linkedCourse": "frontend-interview",
    "source": "https://roadmap.sh/frontend",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "HTML, CSS and accessibility",
        "learn": "Semantic HTML, forms, CSS layout, responsive design, focus handling, WCAG basics.",
        "build": "Ship a multi-page portfolio with labeled form fields and mobile menu.",
        "done": "Use keyboard only; pass a contrast and landmark audit."
      },
      {
        "title": "JavaScript and TypeScript",
        "learn": "Closures, promises, modules, async errors, types, narrowing and practical DOM APIs.",
        "build": "Build a typed task manager with saved state and empty/loading/error UI.",
        "done": "Explain async sequence and test 5 edge cases."
      },
      {
        "title": "React engineering",
        "learn": "Components, state ownership, hooks, memoization only after measurement, forms and testing.",
        "build": "Build a search/filter UI backed by an actual data file or API.",
        "done": "State is predictable; tests cover filtering and accessibility."
      },
      {
        "title": "Next.js 16 application",
        "learn": "App Router, server/client boundaries, caching, route handlers, metadata, authentication and protected APIs.",
        "build": "Deploy a public course listing with a server-validated private dashboard.",
        "done": "Verify 401 and 403 from direct API requests and measure page load."
      },
      {
        "title": "Job-ready execution",
        "learn": "Performance budgets, real UX tests, code review, deployment, and architecture explanations.",
        "build": "Publish a portfolio project with a README, tests and a recorded technical walkthrough.",
        "done": "Demonstrate mobile and desktop, typecheck, and handle API failure."
      }
    ]
  },
  {
    "id": "backend",
    "title": "Backend / Java engineer 2026",
    "role": "Web",
    "level": "Intermediate",
    "summary": "Model reliable contracts, concurrent writes and database-backed APIs.",
    "linkedCourse": "java-spring",
    "source": "https://roadmap.sh/backend",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Programming core",
        "learn": "Java collections, generics, exceptions, records, streams and concurrency primitives.",
        "build": "Build a word counter and thread-safe request stats service.",
        "done": "Test invalid input, empty collections and concurrency."
      },
      {
        "title": "HTTP and server boundaries",
        "learn": "REST resources, status codes, validation, sessions, authorization, pagination and rate limits.",
        "build": "Implement a student enrollment HTTP API.",
        "done": "Prove unauthorized and cross-tenant requests return 401/403 without leaking data."
      },
      {
        "title": "PostgreSQL integrity",
        "learn": "Relations, constraints, indexes, joins, transactions, race conditions and migrations.",
        "build": "Add a unique enrollment constraint and atomic upsert.",
        "done": "Two simultaneous enrollment requests cannot create duplicates."
      },
      {
        "title": "Spring Boot delivery",
        "learn": "Controllers/services/repositories, dependency injection, testing, configuration and observability.",
        "build": "Create a Spring Boot REST app with integration tests and structured logging.",
        "done": "Document all contracts and run tests against disposable PostgreSQL."
      },
      {
        "title": "Production habits",
        "learn": "Containers, secrets, CI gates, load tests, rollback and backups.",
        "build": "Build an image and deploy to isolated staging.",
        "done": "Execute smoke checks and one actual backup/restore test."
      }
    ]
  },
  {
    "id": "fullstack",
    "title": "Full-stack developer 2026",
    "role": "Web",
    "level": "Beginner → Advanced",
    "summary": "End-to-end UX and API reliability without skipping fundamentals.",
    "linkedCourse": "java-spring",
    "source": "https://roadmap.sh/full-stack",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Browser and typed UI",
        "learn": "Semantic HTML, responsive CSS, JS, TS, React state.",
        "build": "Create accessible course discovery with search and filters.",
        "done": "Verify keyboard navigation, visible focus indicators and contrast at mobile widths; document each failure and retest the fix."
      },
      {
        "title": "Auth and data boundaries",
        "learn": "Session cookies, authorization, validation, normalized SQL schema.",
        "build": "Build login and per-user draft content.",
        "done": "Send requests without a session and with a different tenant account; both must be rejected by the server, not just hidden in the UI."
      },
      {
        "title": "End-to-end features",
        "learn": "Design transactional APIs, optimistic UI cautiously, error and empty states.",
        "build": "Implement course enroll + progress + retry-safe XP.",
        "done": "Concurrent completion earns progress once."
      },
      {
        "title": "Quality and runtime",
        "learn": "Unit, contract, integration, E2E tests, migrations and logging.",
        "build": "Deploy the build into isolated staging with test accounts; run a complete login, enrollment and recovery test sequence.",
        "done": "All gates and a real browser smoke flow pass."
      },
      {
        "title": "Deployment and operations",
        "learn": "TLS, CI/CD, backup restore, alerts and incident response.",
        "build": "Publish one real project with reproducible deployment instructions.",
        "done": "Can deploy, diagnose and roll back safely."
      }
    ]
  },
  {
    "id": "genai",
    "title": "GenAI / RAG engineer 2026",
    "role": "AI",
    "level": "Intermediate",
    "summary": "Grounded applications, evaluation, safety and tool-control practices.",
    "linkedCourse": "genai-rag",
    "source": "https://roadmap.sh/ai-engineer",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Python and data basics",
        "learn": "Python, virtual environments, HTTP, JSON, type checks and testing.",
        "build": "Write a clean document ingestion CLI.",
        "done": "Empty/malformed files return validation errors."
      },
      {
        "title": "LLM application basics",
        "learn": "Token budgets, structured outputs, prompt boundaries, provenance and permissions.",
        "build": "Create a constrained FAQ generator using only authorized notes.",
        "done": "Unknown questions produce insufficient-evidence outcomes."
      },
      {
        "title": "Retrieval and RAG",
        "learn": "Chunking, metadata, permission-aware search, ranking and citation evaluation.",
        "build": "Build a 50-document RAG index with tenant filters.",
        "done": "Zero cross-tenant hits in a negative test suite."
      },
      {
        "title": "Tool agents",
        "learn": "Narrow schemas, server validation, approvals, idempotency and timeouts.",
        "build": "Add read-only course tools and approved draft creation.",
        "done": "A malicious prompt cannot publish or delete."
      },
      {
        "title": "Operations and evaluation",
        "learn": "Test set, hallucination analysis, latency/cost measurement, privacy and monitoring.",
        "build": "Publish fixed eval suite and weekly regression report.",
        "done": "Pass measured quality and privacy gates with source logs."
      }
    ]
  },
  {
    "id": "data-analyst",
    "title": "Data analyst 2026",
    "role": "Data",
    "level": "Beginner → Job-ready",
    "summary": "SQL, Python, measurable decisions, dashboards and transparent limitations.",
    "linkedCourse": "data-analytics",
    "source": "https://roadmap.sh/data-analyst",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Spreadsheet and statistics",
        "learn": "Rates, denominators, cohort definitions, distribution, outliers and sampling bias.",
        "build": "Build a clean workbook with five verified metrics.",
        "done": "Recompute three published dashboard metrics independently from the raw rows and reconcile all totals before release."
      },
      {
        "title": "SQL and modeling",
        "learn": "Joins, group by, distinct, window functions and date boundaries.",
        "build": "Write ten queries for learning funnel events.",
        "done": "Tests include zero-enrollment courses and duplicate events."
      },
      {
        "title": "Python analysis",
        "learn": "Pandas data cleaning, validation, plotting, reproducibility.",
        "build": "Publish notebook with clean/invalid row counts.",
        "done": "No private user fields exposed in output."
      },
      {
        "title": "BI visualization",
        "learn": "Power BI or equivalent, dimensions, measures and filter context.",
        "build": "Build a dashboard that displays refresh time and source definitions.",
        "done": "Every visual reconciles with a source query."
      },
      {
        "title": "Interview cases",
        "learn": "Funnel diagnosis, communication, assumptions and proposed tests.",
        "build": "Present a concise report for a hypothetical product drop.",
        "done": "Separate observed data from explanations and decisions."
      }
    ]
  },
  {
    "id": "data-engineer",
    "title": "Data engineer 2026",
    "role": "Data",
    "level": "Intermediate",
    "summary": "Reliable ingestion, warehouses and orchestration fundamentals.",
    "linkedCourse": "data-engineering",
    "source": "https://roadmap.sh/data-engineer",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Python and strong SQL",
        "learn": "Data validation, files, joins, transactions and performance.",
        "build": "Build a deduplicated event ingestion batch.",
        "done": "Run the ingest pipeline twice with the same fixture and verify event IDs, row counts and sums remain unchanged."
      },
      {
        "title": "Modeling and quality",
        "learn": "Event grain, partitioning, type/nullable contracts, star schema basics.",
        "build": "Create raw, cleaned and aggregate layers.",
        "done": "Run uniqueness, freshness and null tests."
      },
      {
        "title": "Orchestration",
        "learn": "Dependencies, retries, idempotency, late records and watermarks.",
        "build": "Schedule a daily pipeline and replay a failed partition.",
        "done": "Recovered totals match expected controls."
      },
      {
        "title": "Warehouse and stream concepts",
        "learn": "OLAP/OLTP tradeoffs, CDC, streaming, storage and cost controls.",
        "build": "Prototype one CDC or streaming event flow.",
        "done": "Define at-least-once handling and deduplication."
      },
      {
        "title": "Operations",
        "learn": "Data observability, lineage, rollback and access scopes.",
        "build": "Set alert on stale partition and test recovery.",
        "done": "Track incident from source to dashboard."
      }
    ]
  },
  {
    "id": "cloud-devops",
    "title": "Cloud / DevOps engineer 2026",
    "role": "Platform",
    "level": "Intermediate",
    "summary": "Containers, IaC, CI/CD and reliability informed by real risk.",
    "linkedCourse": "cloud-aws",
    "source": "https://roadmap.sh/devops",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Linux and networks",
        "learn": "Shell, process permissions, HTTP/TLS, DNS, TCP/IP and firewall paths.",
        "build": "Deploy a minimal service on a VM with HTTPS.",
        "done": "Use network scan and firewall rules to confirm only required service ports are reachable from the intended networks."
      },
      {
        "title": "Containers",
        "learn": "Docker images, volumes, multi-stage builds, runtime configuration.",
        "build": "Containerize a Next.js service and Postgres locally.",
        "done": "Containers restart without losing database data."
      },
      {
        "title": "Cloud identities",
        "learn": "Least-privilege IAM, VPC, private subnets, storage and secret management.",
        "build": "Draw and implement an isolated dev environment.",
        "done": "Prove the database accepts authorized private-network connections while rejecting all direct public internet connections."
      },
      {
        "title": "Automation",
        "learn": "GitHub Actions/other CI, artifact promotion, IaC and migrations.",
        "build": "Run test/build/scan and staging deploy pipeline.",
        "done": "Trigger one deliberate failing integration test and verify deployment is blocked with an actionable failure report."
      },
      {
        "title": "Reliability",
        "learn": "Monitoring, SLOs, backups, cost and rollback.",
        "build": "Run an incident game day with deliberate failed deployment.",
        "done": "Restore service and document timeline."
      }
    ]
  },
  {
    "id": "cybersecurity",
    "title": "AppSec / DevSecOps 2026",
    "role": "Security",
    "level": "Intermediate",
    "summary": "OWASP 2025, identity, supply chain and security tests.",
    "linkedCourse": "appsec-2025",
    "source": "https://top10.owasp.org/",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Web security model",
        "learn": "HTTP session flow, trust boundaries, encoding and validation.",
        "build": "Create an LMS course-access threat model identifying actors, entry points, protected resources, and cross-tenant abuse paths.",
        "done": "Enumerate assets, actors and entry points."
      },
      {
        "title": "OWASP 2025 threats",
        "learn": "Broken access control, security misconfiguration, supply chain, injection, auth failures and logging.",
        "build": "Write ten concrete negative API tests.",
        "done": "No private response in cross-tenant cases."
      },
      {
        "title": "Secure development",
        "learn": "Dependency review, secrets, CSP, signed delivery and reproducible CI.",
        "build": "Add automated dependency scanning and secret detection.",
        "done": "Leak tests and dependency policy pass."
      },
      {
        "title": "Cloud and service security",
        "learn": "Least privilege, audit events, rate limits, backup encryption and retention.",
        "build": "Protect a storage bucket and create audit events.",
        "done": "Unauthorized principal cannot read private files."
      },
      {
        "title": "Blue-team exercise",
        "learn": "Incident triage, sanitized logs, root cause and fixes.",
        "build": "Investigate an access-control regression in a lab.",
        "done": "Produce reproducible report and regression test."
      }
    ]
  },
  {
    "id": "mobile",
    "title": "React Native mobile engineer 2026",
    "role": "Mobile",
    "level": "Intermediate",
    "summary": "Cross-platform UI, offline safety, secure storage and release quality.",
    "linkedCourse": "mobile-react-native",
    "source": "https://roadmap.sh/react-native",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "React and TypeScript",
        "learn": "Hooks, state composition, stable keys, React Native components.",
        "build": "Build an accessible card/list screen.",
        "done": "Navigate with a screen reader and keyboard, verify control labels and states, and fix any inaccessible interaction."
      },
      {
        "title": "Navigation and networking",
        "learn": "Routing, authenticated APIs, loading/empty/error, pagination.",
        "build": "Connect to a real permitted course endpoint.",
        "done": "Failure and retries visibly handled."
      },
      {
        "title": "Offline and sync",
        "learn": "Cache policy, local drafts, queued updates, conflict and auth expiry.",
        "build": "Implement offline reading with explicit stale indication.",
        "done": "Pending progress not reported as saved."
      },
      {
        "title": "Quality and release",
        "learn": "Device tests, performance, platform permissions, deep links and secure storage.",
        "build": "Produce an internal mobile release, collect device-specific crash reports and test offline recovery before wider distribution.",
        "done": "No server secrets bundled and test matrix documented."
      },
      {
        "title": "Portfolio",
        "learn": "App architecture and published release notes.",
        "build": "Demo app under test distribution with documented permissions.",
        "done": "Explain core decisions and test cases."
      }
    ]
  },
  {
    "id": "qa-testing",
    "title": "QA automation engineer 2026",
    "role": "Quality",
    "level": "Beginner → Intermediate",
    "summary": "Layered quality: contracts, browser behavior and safe concurrency testing.",
    "linkedCourse": "frontend-interview",
    "source": "https://roadmap.sh/qa",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Testing fundamentals",
        "learn": "Arrange-act-assert, test levels and useful boundaries.",
        "build": "Write unit tests for five validation functions.",
        "done": "Write behavior-focused assertions for successful requests, error responses and persistent state rather than only implementation details."
      },
      {
        "title": "API testing",
        "learn": "Auth, status codes, schema, retries and invalid inputs.",
        "build": "Build 12 negative course API contract cases.",
        "done": "Forbidden requests never leak content."
      },
      {
        "title": "UI automation",
        "learn": "Playwright or equivalent, selectors, accessibility and network states.",
        "build": "Automate catalog, login and lesson navigation.",
        "done": "Tests pass with slower network and empty data."
      },
      {
        "title": "Data integrity",
        "learn": "Concurrency, deterministic fixtures and transactional cleanup.",
        "build": "Test parallel lesson-completion calls.",
        "done": "Fire concurrent completion requests and assert one progress record plus exactly one XP award for the user."
      },
      {
        "title": "Delivery gates",
        "learn": "CI, flaky test diagnosis, reports and triage.",
        "build": "Produce a release checklist and structured failed-test report.",
        "done": "Attach reproducible inputs, failing test output, environment details and a minimal fix plan for each regression."
      }
    ]
  },
  {
    "id": "sde-interviews",
    "title": "SDE / DSA interviews 2026",
    "role": "Jobs",
    "level": "Intermediate",
    "summary": "Technique, dry runs, complexity and thoughtful communication.",
    "linkedCourse": "sde-placement",
    "source": "https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Arrays and maps",
        "learn": "Complexity, frequency maps, prefix sums and two pointers.",
        "build": "Solve and test two-sum and longest unique substring.",
        "done": "For each solved problem, state the invariant, expected complexity and at least three edge cases including empty or duplicate inputs."
      },
      {
        "title": "Search and recursion",
        "learn": "Binary search, recursive state and sorting tradeoffs.",
        "build": "Implement search and compare with linear scan.",
        "done": "Trace three boundary examples by hand and compare pointer changes and final output to tested code."
      },
      {
        "title": "Trees and graphs",
        "learn": "Traversals, heaps, adjacency lists, BFS, DFS and shortest paths.",
        "build": "Implement BFS with an explicit FIFO queue, visited set and parent map, then test disconnected and cyclic graphs.",
        "done": "Verify cycle handling and visit order."
      },
      {
        "title": "Dynamic programming",
        "learn": "State definition, transition, base cases and space optimization.",
        "build": "Solve climbing stairs and one knapsack variant.",
        "done": "Explain complexity without memorized code."
      },
      {
        "title": "Interview simulation",
        "learn": "Clarifying questions, solution progression, tests and follow-up.",
        "build": "Do six 45-minute practice interviews and self-review recordings.",
        "done": "Keep a concrete error log and corrected solutions."
      }
    ]
  },
  {
    "id": "campus-placement",
    "title": "Campus placement and aptitude 2026",
    "role": "Jobs",
    "level": "Beginner",
    "summary": "Quant, reasoning, CS basics, communication and actual practice.",
    "linkedCourse": "campus-aptitude",
    "source": "https://www.geeksforgeeks.org/aptitude/aptitude-questions-and-answers/",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Quantitative ability",
        "learn": "Percentages, ratios, time-work, profit-loss and averages.",
        "build": "Solve 30 timed questions with written calculations.",
        "done": "Review every error and recompute answers."
      },
      {
        "title": "Logical reasoning",
        "learn": "Series, arrangements, statements and syllogisms.",
        "build": "Solve 20 questions; explain rule and alternatives.",
        "done": "Do not claim unique patterns without sufficient constraints."
      },
      {
        "title": "Verbal communication",
        "learn": "Reading comprehension, concise emails and technical explanations.",
        "build": "Present a two-minute project summary and five behavioral stories.",
        "done": "Claims backed by true project actions."
      },
      {
        "title": "Core CS",
        "learn": "OS, DBMS, networks, OOP and SQL fundamentals.",
        "build": "Answer 25 core CS questions with diagrams or examples.",
        "done": "Explain ACID, thread versus process and HTTP/TLS."
      },
      {
        "title": "Selection process rehearsal",
        "learn": "Resume, online coding, technical and HR preparation.",
        "build": "Create a transparent CV and a revision calendar.",
        "done": "No fictitious internships, metrics or certificates."
      }
    ]
  },
  {
    "id": "genai-product-engineer",
    "title": "GenAI application engineer roadmap 2026",
    "role": "AI",
    "level": "Intermediate → Job-ready",
    "summary": "Learn LLM fundamentals, safe tools, retrieval, evaluation and production deployment using measurable milestones.",
    "linkedCourse": "llm-foundations",
    "source": "https://roadmap.sh/ai-engineer",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Programming & model primitives",
        "learn": "Python or TypeScript, HTTP APIs, tokens, context budgets and model invocation boundaries.",
        "build": "A tiny CLI that parses user input, validates a JSON response contract and reports true token usage from a provider when available.",
        "done": "The CLI handles missing keys, invalid JSON and rate-limit errors without fabricated success."
      },
      {
        "title": "Prompt and retrieval design",
        "learn": "Schema-constrained outputs, source chunking, authorized lexical/vector retrieval and abstention.",
        "build": "A question-answer flow over published CLP lessons with passage IDs and a refusal for missing evidence.",
        "done": "At least 20 annotated questions verify citation quality and tenant isolation."
      },
      {
        "title": "Tools and orchestration",
        "learn": "Tool schemas, state machines, bounded retries, human approvals and MCP capability consent.",
        "build": "Create a read-only course-search assistant with one separately approved instructor draft action.",
        "done": "Cross-tenant requests, unsupported tools and unapproved writes are blocked by the server."
      },
      {
        "title": "Evaluation and safety",
        "learn": "Golden sets, adversarial prompts, injection threat models, private-data leakage checks and regression tracking.",
        "build": "Run 30 labeled cases covering normal, unknown, restricted and injection requests.",
        "done": "Every privacy failure blocks release; output corrections are recorded per case."
      },
      {
        "title": "Production engineering",
        "learn": "Request budgets, latency, caching policy, observability, secret storage, outages and rollbacks.",
        "build": "Document SLO, cost assumptions and failure behavior for a deployable RAG API.",
        "done": "A build/test gate passes and a real restore or rollback drill is documented."
      }
    ]
  },
  {
    "id": "agentic-ai-builder",
    "title": "Agentic AI & MCP engineer roadmap 2026",
    "role": "AI",
    "level": "Intermediate → Advanced",
    "summary": "Build inspectable workflows where authorization, approvals and recovery are stronger than model instructions.",
    "linkedCourse": "mcp-tooling",
    "source": "https://modelcontextprotocol.io/specification/2026-07-28",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Tool contracts",
        "learn": "Arguments, JSON Schema, side effects, authentication and host/server responsibility.",
        "build": "A read-only course lookup tool with explicit input validation.",
        "done": "Malformed arguments, unknown names and unauthorized slugs are rejected."
      },
      {
        "title": "MCP discovery and consent",
        "learn": "Host/client/server roles, tools, resources, prompts and tool annotation trust limits.",
        "build": "Inventory possible tools with read/write scopes and display user-visible consent descriptions.",
        "done": "The client cannot invoke write tools without authenticated approval."
      },
      {
        "title": "State and durable execution",
        "learn": "Graph nodes, checkpoints, idempotency and restart semantics.",
        "build": "A draft/review/publish graph with transactional idempotency records.",
        "done": "Retries do not duplicate side effects and a failed node can be resumed safely."
      },
      {
        "title": "Injection and tool-output risk",
        "learn": "Untrusted retrieved data, prompt injection, token scope and secure logging.",
        "build": "A negative test suite containing malicious document instructions and forged tool metadata.",
        "done": "The model cannot access secrets or cross-tenant content through tool results."
      },
      {
        "title": "Production demonstration",
        "learn": "Tracing, resource budgets, bounded steps, failure reporting and human handoff.",
        "build": "Publish a technical README, tests and short walkthrough of a bounded agent system.",
        "done": "Every demonstrated operation is real, observable and permissioned."
      }
    ]
  },
  {
    "id": "genai-interview-track",
    "title": "GenAI engineering interview & portfolio roadmap",
    "role": "Jobs",
    "level": "Intermediate → Job-ready",
    "summary": "Prepare real case studies across RAG, ranking, agent security, evaluation, costs and system design.",
    "linkedCourse": "genai-engineer-interview",
    "source": "https://roadmap.sh/ai-engineer",
    "updated": "2026-11-16",
    "phases": [
      {
        "title": "Core LLM concepts",
        "learn": "Tokenization, transformers, attention intuition, temperature and context budgets.",
        "build": "Write a two-page study note with runnable JavaScript checks and ten questions.",
        "done": "Explain tokenizer limitations and prompt/output budget without unsupported performance claims."
      },
      {
        "title": "Retrieval coding screen",
        "learn": "Cosine similarity, top-k, stable sorting, hybrid retrieval and permission filters.",
        "build": "Implement and test a retrieval ranker with missing and tied scores.",
        "done": "Tests pass for zero vectors, duplicate IDs, tie-breaking and forbidden documents."
      },
      {
        "title": "System design rehearsal",
        "learn": "RAG ingestion, page citations, ACLs, evaluation, model fallback and observability.",
        "build": "Whiteboard a multi-tenant learning assistant that serves 1,000 concurrent student requests.",
        "done": "Explain assumed capacity, failure behavior, auth checks and cost without presenting made-up measured metrics."
      },
      {
        "title": "Secure agent exercise",
        "learn": "Tool schemas, approvals, prompt injection, idempotency and audit events.",
        "build": "Show a read-only assistant and a write action blocked until explicitly approved.",
        "done": "Negative tests reject indirect injection and unapproved writes."
      },
      {
        "title": "Portfolio and interview practice",
        "learn": "Technical communication, reproducibility, privacy, model changes and measurement.",
        "build": "Publish original source, tests, deployment notes, risk log and short narrated demo.",
        "done": "A reviewer can reproduce results and no invented internship, model accuracy or placement claim appears."
      }
    ]
  },
  ...DATA_ENGINEERING_ROADMAPS
];

export type GuideQuestion = { question: string; options: [string, string, string, string]; correct: number; explanation: string };
// Original short formative questions. Client grading is for self-practice only.
export const GUIDE_QUIZZES: Record<string, GuideQuestion[]> = {
  'html-css': [
    { question: 'Which element identifies primary page content?', options: ['div', 'main', 'span', 'b'], correct: 1, explanation: 'main is the semantic landmark for the page’s primary content.' },
    { question: 'What does grid-template-columns: repeat(auto-fit, ...) help with?', options: ['Database indexing', 'Responsive columns', 'JWT validation', 'HTTP caching'], correct: 1, explanation: 'auto-fit permits columns to reflow as available width changes.' },
    { question: 'Where must submitted form data be validated?', options: ['Only browser', 'Only CSS', 'Server', 'Nowhere'], correct: 2, explanation: 'Browser checks can be bypassed; the server validates untrusted input.' },
  ],
  javascript: [
    { question: 'What does ?? preserve that || might replace?', options: ['Zero', 'undefined', 'null', 'NaN always'], correct: 0, explanation: 'Nullish coalescing only falls back on null or undefined.' },
    { question: 'What is a TypeScript discriminated union useful for?', options: ['Compressing files', 'Modeling distinct states', 'Encrypting passwords', 'Making SQL indexes'], correct: 1, explanation: 'A tag field narrows the fields available in each state.' },
    { question: 'What should be shown if an API returns a failure?', options: ['Blank page forever', 'Error UI and retry', 'Invented data', 'Success badge'], correct: 1, explanation: 'An explicit error and retry action are safer than hiding failures.' },
  ],
  dsa: [
    { question: 'Binary search requires which condition?', options: ['Sorted input', 'Graph input', 'Random input', 'Hashed input'], correct: 0, explanation: 'Binary search relies on an ordering compatible with comparisons.' },
    { question: 'Which data structure is typical for BFS?', options: ['Stack only', 'Queue', 'Binary heap only', 'Set only'], correct: 1, explanation: 'A queue explores vertices in increasing hop distance in an unweighted graph.' },
    { question: 'Two pointers can help find a pair sum efficiently in...', options: ['Sorted array', 'Any cyclic graph', 'Encrypted file', 'Unsorted random text without conditions'], correct: 0, explanation: 'Moving pointers based on comparison depends on sorted data.' },
  ],
  react: [
    { question: 'Where should premium content authorization happen?', options: ['Only hidden button', 'Server route', 'Navbar', 'CSS'], correct: 1, explanation: 'Server code must enforce entitlements before returning private content.' },
    { question: 'What is a good key for a mapped list?', options: ['Array index always', 'Random value every render', 'Stable item ID', 'Nothing'], correct: 2, explanation: 'Stable IDs preserve item identity across changes.' },
    { question: 'When is client component code needed?', options: ['Every page', 'Browser interaction', 'Static heading only', 'All database queries'], correct: 1, explanation: 'Client components enable interactive browser state and event handlers.' },
  ],
  node: [
    { question: 'HTTP 403 typically means...', options: ['Request completed', 'Forbidden', 'Created', 'Moved permanently'], correct: 1, explanation: '403 indicates the identity does not have required permission.' },
    { question: 'Why limit page size in an API?', options: ['Hide all data', 'Bound memory and work', 'Skip authorization', 'Disable caching'], correct: 1, explanation: 'Pagination bounds cost of a single request.' },
    { question: 'Client JSON data is...', options: ['Trusted', 'Always typed', 'Untrusted input', 'Already authorized'], correct: 2, explanation: 'All external payloads need server validation and permission checks.' },
  ],
  sql: [
    { question: 'Which join retains unmatched rows from the left table?', options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NONE'], correct: 1, explanation: 'LEFT JOIN retains each left-side row even if no right-side row matches.' },
    { question: 'Why use a UNIQUE constraint?', options: ['Improve colors', 'Enforce an invariant', 'Send email', 'Run JSX'], correct: 1, explanation: 'Uniqueness is enforced atomically by the database.' },
    { question: 'Which command helps inspect a query plan?', options: ['EXPLAIN', 'PRINT', 'SELECT STYLE', 'LOGOUT'], correct: 0, explanation: 'EXPLAIN reveals how the database intends to execute a query.' },
  ],
  'system-design': [
    { question: 'What must a sensitive cache key include?', options: ['Only title', 'Permission context', 'Random color', 'Build number only'], correct: 1, explanation: 'Tenant and authorization context prevent cross-user leakage.' },
    { question: 'Why design idempotent operations?', options: ['Avoid duplicate effects on retry', 'Make CSS faster', 'Change colors', 'Remove authentication'], correct: 0, explanation: 'Retries should not duplicate side effects such as billing or XP.' },
    { question: 'Which quality can a queue improve?', options: ['Background task buffering', 'Browser font size', 'CSS specificity', 'Keyboard focus'], correct: 0, explanation: 'Queues decouple request completion from asynchronous work.' },
  ],
  devops: [
    { question: 'Where should production secrets live?', options: ['Git commit', 'Client bundle', 'Secret manager', 'Public README'], correct: 2, explanation: 'Secret managers restrict access to runtime credentials.' },
    { question: 'Does a successful build guarantee live site health?', options: ['Yes', 'No', 'Only on Windows', 'Only for CSS'], correct: 1, explanation: 'Runtime checks and user-flow smoke tests are also needed.' },
    { question: 'What is staging for?', options: ['Production customer data', 'Pre-release validation', 'Removing tests', 'Publishing secrets'], correct: 1, explanation: 'Staging safely tests release candidates outside production.' },
  ],
  security: [
    { question: 'Is hiding an admin button sufficient security?', options: ['Yes', 'No', 'For CSS only', 'For logged-in pages only'], correct: 1, explanation: 'Permissions must be checked server-side.' },
    { question: 'What is cross-tenant isolation?', options: ['Sharing all data', 'Preventing one tenant reading another', 'Changing theme', 'Splitting CSS'], correct: 1, explanation: 'Tenant boundaries must be applied to both queries and writes.' },
    { question: 'What should public API errors avoid?', options: ['An error code', 'SQL secrets and stack traces', 'A status code', 'A safe message'], correct: 1, explanation: 'Internal exceptions should not leak sensitive details.' },
  ],
  ai: [
    { question: 'Why ground responses in retrieved sources?', options: ['Increase unsupported guesses', 'Support factual claims', 'Expose all data', 'Skip evaluation'], correct: 1, explanation: 'Retrieved passages give evidence for factual outputs.' },
    { question: 'Which documents may an assistant retrieve?', options: ['All private files', 'Authorized files', 'Any guessed URL', 'Secrets'], correct: 1, explanation: 'Retrieval must honor the current user’s permissions.' },
    { question: 'What should happen when sources are insufficient?', options: ['Invent facts', 'Explain uncertainty', 'Leak other data', 'Guess silently'], correct: 1, explanation: 'The system should acknowledge insufficient evidence.' },
  ],
  python: [
    { question: 'How should None values be treated in a numeric average?', options: ['Automatically count as 0', 'Handle explicitly', 'Convert to passwords', 'Ignore errors silently'], correct: 1, explanation: 'Data-cleaning policy should be explicit and validated.' },
    { question: 'What is Counter useful for?', options: ['Frequency aggregation', 'CSS gradients', 'HTTP redirects', 'TLS certificates'], correct: 0, explanation: 'Counter tallies occurrences in an iterable.' },
    { question: 'Why pin library versions?', options: ['Repeatability', 'Larger images', 'Disable tests', 'Hide code'], correct: 0, explanation: 'Pinned dependencies improve reproducibility.' },
  ],
  testing: [
    { question: 'What are the three basic phases of a focused test?', options: ['Run, wait, hope', 'Arrange, act, assert', 'Copy, paste, deploy', 'Read, hide, skip'], correct: 1, explanation: 'Arrange-act-assert is a standard structure for behavioral tests.' },
    { question: 'What does a concurrency test check?', options: ['Parallel operations and invariants', 'Only font color', 'SEO title only', 'Whitespace'], correct: 0, explanation: 'It verifies correct behavior under simultaneous requests.' },
    { question: 'Which should a browser smoke test include?', options: ['Only npm install', 'User navigation and errors', 'Only schema text', 'Only git status'], correct: 1, explanation: 'Browser tests validate user-observable flows and failures.' },
  ],
};

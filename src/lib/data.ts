import { Course, Project, Quiz } from './types';

export const COURSES: Course[] = [
  {
    "id": "c-fe-101",
    "title": "PILLAR 01: Frontend & Next.js RSC",
    "slug": "frontend-mastery",
    "description": "Master modern web interfaces with semantic HTML5, fluid Flexbox/Grid layouts, Tailwind CSS, TypeScript, and React 18 / Next.js App Router.",
    "track": "FRONTEND",
    "difficulty": "INTERMEDIATE",
    "duration": "45 Hours",
    "rating": 4.95,
    "modulesCount": 6,
    "lessonsCount": 18,
    "modules": [
      {
        "id": "m-pillar-01-1",
        "title": "Module 1: Semantic HTML5",
        "order": 1,
        "lessons": [
          {
            "id": "p1-l01",
            "title": "Semantic HTML5 and Document Structure",
            "slug": "semantic-html5-and-document-structure",
            "duration": "45 min",
            "order": 1,
            "content": `## Give the page a meaningful structure

Build a workshop schedule with HTML elements that describe what visitors can do. A page header introduces the schedule. A nav holds links to major locations. The main element wraps the primary content. Each workshop is a self-contained article with its own heading. The search element identifies the controls that filter the workshops. The filtered results stay in the main content.

## Run a complete local example

Save the following as workshops.html and open it in a browser. The page and its section links also work without JavaScript. The search controls appear once JavaScript attaches the filter.

\`\`\`html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Community Workshop Schedule</title>
</head>
<body>
  <header>
    <a href="#main-content">Skip to schedule</a>
    <h1>Community Workshop Schedule</h1>
    <nav aria-label="On this page">
      <a href="#workshops">Workshops</a>
      <a href="#visit">Visiting</a>
    </nav>
  </header>
  <main id="main-content" tabindex="-1">
    <section id="workshops" aria-labelledby="workshops-title">
      <h2 id="workshops-title">Workshops</h2>
      <search id="workshop-search" aria-label="Workshop search" hidden>
        <label for="query">Filter by workshop title</label>
        <input id="query" type="search">
      </search>
      <p id="workshop-count" role="status">2 workshops shown.</p>
      <article>
        <h3>Repair a flat tire</h3>
        <p>Starts at <time datetime="10:00">10:00 a.m.</time></p>
      </article>
      <article>
        <h3>Plan a container garden</h3>
        <p>Starts at <time datetime="14:00">2:00 p.m.</time></p>
      </article>
    </section>
    <section id="visit" aria-labelledby="visit-title">
      <h2 id="visit-title">Visiting</h2>
      <p>Enter through the library courtyard.</p>
    </section>
  </main>
  <script>
    const query = document.querySelector('#query');
    const workshops = document.querySelectorAll('#workshops article');
    const count = document.querySelector('#workshop-count');
    function updateWorkshops() {
      const term = query.value.trim().toLowerCase();
      let shown = 0;
      for (const workshop of workshops) {
        const title = workshop.querySelector('h3').textContent.toLowerCase();
        const matches = title.includes(term);
        workshop.hidden = !matches;
        if (matches) shown += 1;
      }
      const label = shown === 1 ? 'workshop' : 'workshops';
      count.textContent = shown + ' ' + label + ' shown.';
    }
    query.addEventListener('input', updateWorkshops);
    updateWorkshops();
    document.querySelector('#workshop-search').hidden = false;
  </script>
</body>
</html>
\`\`\`

## Verify the result

- Both workshop headings are visible when the page loads.
- Entering \`GARDEN\` leaves only Plan a container garden and updates the status to 1 workshop shown.
- Entering \`welding\` hides both articles and updates the status to 0 workshops shown. Clearing the field restores both articles.
- Press Tab from the top of the page and activate Skip to schedule. Focus should move to the main content. In browser accessibility tools, inspect the main, navigation and search landmarks and verify that the search input is named Filter by workshop title.

## Common mistakes

- Styling a div as a link or button. Native links and buttons already provide keyboard focus and activation behavior.
- Using heading levels to pick font sizes. Choose levels by the structure of the document and set the visual size with CSS.
- Relying on placeholder text to identify a field. A visible label remains present during typing and gives the field an accessible name.
- Using a search element around the results. Place the filtering controls in that landmark and keep the articles in the content area.

## Practice

Add a third workshop using an article, heading and machine-readable start time. Update the initial count in the HTML for visitors who have JavaScript disabled. Search for a word only in the new title and confirm that the live count displays 1. Add a visible empty-state message that appears when there are no matches and clears when you remove the query. Verify both mouse and keyboard input.`
          },
          {
            "id": "p1-l02",
            "title": "CSS Fundamentals, Box Model and Specificity",
            "slug": "css-fundamentals-box-model-and-specificity",
            "duration": "50 min",
            "order": 2,
            "content": "## Introduction\n\nCascading Style Sheets (CSS) is a declarative domain-specific language designed to compute visual formatting models for DOM elements. While modern frameworks often abstract styling behind utilities or CSS-in-JS abstractions, subtle layout bugs, unintentional overflow, and z-index wars inevitably stem from a misunderstanding of CSS fundamentals: the box model, margin collapsing, stacking contexts, and selector specificity rules.\n\nProfessional frontend engineers treat CSS as an algorithmic pipeline consisting of cascade resolution, specificity weighting, inheritance, and layout geometry calculation.\n\n## Core Concepts & Internal Architecture\n\n### 1. The Standard vs. Alternative Box Model\nEvery element in the visual formatting model produces a rectangular box consisting of four concentric layers:\n1. **Content**: The inner text, image, or child element area.\n2. **Padding**: Transparent spacing surrounding the content.\n3. **Border**: The stroke line drawn outside padding.\n4. **Margin**: Transparent clearance separating the box from neighbors.\n\n```\n+-------------------------------------------------------+\n| Margin                                                |\n|   +-----------------------------------------------+   |\n|   | Border                                        |   |\n|   |   +---------------------------------------+   |   |\n|   |   | Padding                               |   |   |\n|   |   |   +-------------------------------+   |   |   |\n|   |   |   | Content Area (Width x Height) |   |   |   |\n|   |   |   +-------------------------------+   |   |   |\n|   |   +---------------------------------------+   |   |\n|   +-----------------------------------------------+   |\n+-------------------------------------------------------+\n```\n\nUnder `box-sizing: content-box` (the historical default), setting `width: 300px`, `padding: 20px`, and `border: 2px` calculates the total rendered width as:\nTotal Width = 300 + 20 + 20 + 2 + 2 = 344px\n\nUnder `box-sizing: border-box` (the modern standard), width and height enclose padding and borders. The content area shrinks automatically:\nTotal Width = 300px (Content Width = 300 - 40 - 4 = 256px)\n\n### 2. Specificity Calculation Weighting\nWhen conflicting CSS declarations target the same property on an element, the browser calculates specificity as a 4-part numeric tuple `(Inline, ID, Class/Attribute/Pseudo-class, Type/Pseudo-element)`:\n- **Inline styles**: `(1, 0, 0, 0)`\n- **IDs** (`#task-board`): `(0, 1, 0, 0)`\n- **Classes, attributes, pseudo-classes** (`.card`, `[data-status]`, `:hover`): `(0, 0, 1, 0)`\n- **Elements and pseudo-elements** (`div`, `p`, `::before`): `(0, 0, 0, 1)`\n\nSpecificity values never carry over into higher ranks; 100 classes `(0, 0, 100, 0)` cannot override a single ID selector `(0, 1, 0, 0)`.\n\n## Practical Implementation: TaskForge Design System Tokens & Base Box Reset\n\n```css\n/* File: src/styles/tokens.css */\n:root {\n  /* Spacing Scale (8pt grid system) */\n  --space-1: 0.25rem;  /* 4px */\n  --space-2: 0.5rem;   /* 8px */\n  --space-3: 0.75rem;  /* 12px */\n  --space-4: 1rem;     /* 16px */\n  --space-6: 1.5rem;   /* 24px */\n  --space-8: 2rem;     /* 32px */\n\n  /* Surface Colors */\n  --color-bg-canvas: #090d16;\n  --color-surface-card: #111827;\n  --color-border-subtle: #1f2937;\n  --color-border-focused: #38bdf8;\n  --color-text-primary: #f9fafb;\n  --color-text-secondary: #9ca3af;\n}\n\n/* Universal Box Model Reset */\n*, *::before, *::after {\n  box-sizing: border-box;\n  margin: 0;\n  padding: 0;\n}\n\n/* Task Card Component Implementation */\n.task-card {\n  /* Specificity: (0, 0, 1, 0) */\n  background-color: var(--color-surface-card);\n  border: 1px solid var(--color-border-subtle);\n  border-radius: 0.75rem;\n  padding: var(--space-4);\n  color: var(--color-text-primary);\n  display: flex;\n  flex-direction: column;\n  gap: var(--space-2);\n  position: relative;\n  transition: border-color 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n/* Margin Collapsing Prevention with Flow-Root */\n.task-container {\n  display: flow-root; /* Establishes a new block formatting context */\n  margin-top: var(--space-6);\n}\n\n/* Stacking Context Isolation */\n.task-modal-overlay {\n  position: fixed;\n  inset: 0;\n  background-color: rgba(0, 0, 0, 0.75);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  /* Isolate stacking context so internal z-indexes do not leak */\n  isolation: isolate;\n  z-index: 100;\n}\n```\n\n## Common Mistakes & Engineering Trade-offs\n\n### 1. Margin Collapsing in Vertical Layouts\nAdjacent vertical margins of block-level elements in normal flow collapse into a single margin equal to the maximum of the two:\n```css\n/* Top element has margin-bottom: 24px */\n.header { margin-bottom: 24px; }\n/* Bottom element has margin-top: 16px */\n.content { margin-top: 16px; }\n/* Resulting spacing is NOT 40px, but 24px! */\n```\n**Correction**: In modern component systems, avoid vertical margins on component wrappers. Prefer parent containers using `display: flex; flex-direction: column; gap: 24px;` where margins never collapse.\n\n### 2. Abuse of `!important`\nUsing `!important` artificially inflates specificity beyond the cascade tuple, triggering maintenance nightmares when subsequent state overrides (e.g., active, disabled states) are required.\n**Correction**: Utilize CSS Cascade Layers (`@layer base, components, utilities;`) to control rule evaluation order regardless of selector specificity.\n\n## Hands-On Exercise\n1. Write a CSS snippet demonstrating margin collapsing between two `<p>` tags, then fix it using `display: flex` with `gap` on the parent container.\n2. Calculate the specificity of `nav#main-nav ul.menu li > a.active:hover`.\n\n## Knowledge Check\n1. **What creates a new stacking context?**  \n   *Answer*: Stacking contexts are formed by elements with `position: relative/absolute` and non-auto `z-index`, `position: fixed/sticky`, `opacity` less than 1, `transform` other than none, or elements explicitly declared with `isolation: isolate`.\n2. **Why does `box-sizing: border-box` make fluid grid calculations easier?**  \n   *Answer*: Because percentage widths (e.g., `width: 33.333%`) remain exact even when adding fixed pixel padding and borders, avoiding wrapping bugs caused by box model bloat.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l03",
            "title": "CSS Grid, Flexbox and Responsive Layouts",
            "slug": "css-grid-flexbox-and-responsive-layouts",
            "duration": "55 min",
            "order": 3,
            "content": "## Introduction\n\nFrontend engineers frequently debate whether to use Flexbox or CSS Grid. The distinction is foundational: **Flexbox is one-dimensional** (calculating layout along either the row or column axis, distributing space dynamically according to content), whereas **CSS Grid is two-dimensional** (defining rows and columns simultaneously, aligning items in strict matrix coordinates).\n\nIn modern responsive architecture, neither replaces the other. Enterprise interfaces like our SaaS workspace, **TaskForge**, use CSS Grid for page scaffolding and multi-column dashboard boards, and Flexbox for internal component alignment like task header actions, user avatars, and badge lists.\n\n## Core Concepts & Internal Architecture\n\n```\n1D Flexbox Axis Alignment:\n+-------------------------------------------------------------+\n| [Item 1] ----> [Item 2 (flex-grow: 1)] ----> [Item 3]       |\n+-------------------------------------------------------------+\nMain Axis (Row) --------------------------------------------->\n\n2D CSS Grid Matrix:\n+-------------------+-------------------+---------------------+\n| Col 1             | Col 2             | Col 3               |\n+-------------------+-------------------+---------------------+\n| Row 1: [Sidebar]  | [Main Kanban Board: 2 Fractions]        |\n+-------------------+-------------------+---------------------+\n| Row 2: [Sidebar]  | [Task Cards Grid] | [Task Details Pane] |\n+-------------------+-------------------+---------------------+\n```\n\n### Intrinsic Sizing Keywords\n- `min-content`: The smallest box size that wraps all soft-wrap opportunities without overflowing.\n- `max-content`: The hypothetical box size if infinite space were available with zero wrapping.\n- `fit-content(limit)`: Clamps the content size to a specified upper bound while allowing shrink-to-fit behavior.\n- `fr` unit: Represents a fraction of the remaining free space in the grid container after fixed tracks are allocated.\n\n### Container Queries vs Media Queries\nTraditional media queries evaluate the global viewport width (`@media (min-width: 1024px)`). Container queries (`@container (min-width: 400px)`) evaluate the parent container's inline size, allowing a `<TaskCard>` component to dynamically switch between compact and detailed layouts regardless of whether it is positioned in a narrow sidebar or a wide canvas view.\n\n## Practical Implementation: TaskForge Responsive Kanban Board\n\n```css\n/* File: src/styles/kanban.css */\n/* 1. Dashboard Page Grid Scaffolding */\n.dashboard-grid {\n  display: grid;\n  grid-template-columns: 260px 1fr 340px;\n  grid-template-rows: 64px 1fr;\n  grid-template-areas:\n    \"header header header\"\n    \"nav    board  details\";\n  height: 100vh;\n  overflow: hidden;\n}\n\n@media (max-width: 1280px) {\n  .dashboard-grid {\n    grid-template-columns: 240px 1fr;\n    grid-template-areas:\n      \"header header\"\n      \"nav    board\";\n  }\n  .dashboard-details {\n    display: none; /* Collapses into sliding drawer */\n  }\n}\n\n@media (max-width: 768px) {\n  .dashboard-grid {\n    grid-template-columns: 1fr;\n    grid-template-areas:\n      \"header\"\n      \"board\";\n  }\n  .dashboard-nav {\n    display: none;\n  }\n}\n\n/* 2. Fluid Kanban Columns with auto-fill and minmax */\n.kanban-board {\n  grid-area: board;\n  display: grid;\n  grid-auto-flow: column;\n  grid-auto-columns: minmax(300px, 360px);\n  gap: 1.5rem;\n  padding: 1.5rem;\n  overflow-x: auto;\n  scroll-snap-type: x mandatory;\n}\n\n.kanban-column {\n  background: var(--color-surface-card);\n  border-radius: 1rem;\n  border: 1px solid var(--color-border-subtle);\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  scroll-snap-align: start;\n}\n\n/* 3. Container Query for Task Cards */\n.task-list {\n  container-type: inline-size;\n  container-name: tasklist;\n  flex: 1;\n  overflow-y: auto;\n  padding: 1rem;\n  display: flex;\n  flex-direction: column;\n  gap: 0.75rem;\n}\n\n.task-card {\n  display: flex;\n  flex-direction: column;\n  gap: 0.5rem;\n  padding: 0.875rem;\n  background: #1e293b;\n  border-radius: 0.5rem;\n}\n\n/* Responsive card layout based on column width, NOT screen width */\n@container tasklist (min-width: 320px) {\n  .task-card-meta {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n  }\n}\n```\n\n## Common Mistakes & Engineering Trade-offs\n\n### Anti-Pattern: Using `100vw` causing horizontal scrollbars\nSetting `width: 100vw` on root containers includes the vertical scrollbar width in the calculation, causing an unwanted 15px horizontal overflow on Windows/Linux browsers.\n**Correction**: Use `width: 100%` on root block containers or `overflow-x: clip`.\n\n### Trade-off: CSS Subgrid vs Independent Track Calculations\n`grid-template-rows: subgrid` allows nested child components (e.g., task card headers, bodies, and footers) to align across different cards in the same row. However, subgrid requires careful fallback planning for legacy browser support.\n\n## Hands-On Exercise\n1. Build a Kanban column where task cards align their titles and footer assignee bars across neighboring cards using CSS Grid with subgrid.\n2. Add a `@container` query that hides task labels when the column width shrinks below 280px.\n\n## Knowledge Check\n1. **When should you use CSS Grid over Flexbox?**  \n   *Answer*: Use CSS Grid when you need two-dimensional layout alignment (both rows and columns) or strict layout templates. Use Flexbox when distributing items along a single axis based on their natural content size.\n2. **What is the difference between `auto-fill` and `auto-fit` in `grid-template-columns: repeat(...)`?**  \n   *Answer*: `auto-fill` creates empty tracks if space permits, maintaining track sizes. `auto-fit` collapses empty tracks to 0px, stretching existing tracks to fill available space.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-01-2",
        "title": "Module 2: Tailwind CSS",
        "order": 2,
        "lessons": [
          {
            "id": "p1-l04",
            "title": "Tailwind CSS and Design Systems",
            "slug": "tailwind-css-and-design-systems",
            "duration": "50 min",
            "order": 4,
            "content": "## Introduction\n\nTailwind CSS has reshaped frontend engineering by operationalizing design tokens into deterministic, utility-first class strings. Rather than maintaining sprawling, out-of-sync BEM (Block Element Modifier) stylesheets with arbitrary hex colors and magic numbers, Tailwind constrains engineering teams to a curated token palette directly compiled via an Ahead-of-Time / Just-In-Time (JIT) scanning engine.\n\nIn enterprise teams, Tailwind acts as the executable design system bridge between Figma token variables and production React components, guaranteeing spacing consistency, standardized accessibility color contrast, and deterministic bundle sizes that plateau under 15KB regardless of application scale.\n\n## Core Concepts & Internal Architecture\n\n### 1. How the JIT Compiler Works\nEarlier utility CSS frameworks generated massive 10MB+ style bundles that had to be purged via PurgeCSS regex scanning. Modern Tailwind (v3+) uses a custom Rust/Node JIT parser:\n1. **Source File Scanning**: Watches configured file globs (`src/**/*.{ts,tsx,html}`).\n2. **Token Extraction**: Identifies candidate utility class strings via fast string tokenization without compiling ASTs.\n3. **On-Demand Rule Generation**: Generates only the exact CSS rules needed into an in-memory stylesheet.\n4. **CSS Deduplication & Minification**: Groups identical media queries and optimizes rule output.\n\n```\n+---------------------------------------------------------+\n|                  Developer Source Files                 |\n|             (e.g., className=\"bg-sky-500 p-4\")          |\n+---------------------------------------------------------+\n                            |\n                            v\n            Tailwind JIT Fast Token Scanner\n                            |\n         +------------------+------------------+\n         | Match against config tokens         |\n         | (.bg-sky-500 { background: #0ea5e9 })\n         +-------------------------------------+\n                            |\n                            v\n          Deduplicated, Minified Production CSS\n             (Typically 8KB - 16KB Gzipped)\n```\n\n## Practical Implementation: TaskForge Design System Configuration & Component\n\n```typescript\n// File: tailwind.config.ts\nimport type { Config } from 'tailwindcss';\n\nconst config: Config = {\n  darkMode: 'class',\n  content: ['./src/**/*.{ts,tsx,jsx,mdx}'],\n  theme: {\n    extend: {\n      colors: {\n        brand: {\n          50: '#f0f9ff',\n          100: '#e0f2fe',\n          500: '#0ea5e9',\n          600: '#0284c7',\n          900: '#0c4a6e',\n        },\n        surface: {\n          canvas: '#090d16',\n          card: '#111827',\n          overlay: 'rgba(17, 24, 39, 0.8)',\n        }\n      },\n      spacing: {\n        '18': '4.5rem',\n        '88': '22rem',\n      },\n      borderRadius: {\n        'card': '1rem',\n      }\n    },\n  },\n  plugins: [],\n};\n\nexport default config;\n```\n\n```tsx\n// File: src/components/ui/TaskCard.tsx\nimport React from 'react';\nimport { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}\n\ninterface TaskCardProps {\n  title: string;\n  priority: 'low' | 'medium' | 'high' | 'urgent';\n  dueDate: string;\n  assigneeName: string;\n  isCompleted?: boolean;\n}\n\nconst priorityStyles = {\n  low: 'bg-slate-500/10 text-slate-400 border-slate-500/20',\n  medium: 'bg-blue-500/10 text-blue-400 border-blue-500/20',\n  high: 'bg-amber-500/10 text-amber-400 border-amber-500/20',\n  urgent: 'bg-rose-500/10 text-rose-400 border-rose-500/20',\n};\n\nexport function TaskCard({ title, priority, dueDate, assigneeName, isCompleted }: TaskCardProps) {\n  return (\n    <article\n      className={cn(\n        'group relative flex flex-col gap-3 p-4 rounded-card bg-surface-card border border-slate-800',\n        'transition-all duration-200 hover:border-slate-700 hover:shadow-xl hover:shadow-sky-500/5',\n        isCompleted && 'opacity-60 grayscale'\n      )}\n    >\n      <div className=\"flex items-center justify-between gap-2\">\n        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium border font-mono', priorityStyles[priority])}>\n          {priority.toUpperCase()}\n        </span>\n        <time className=\"text-xs text-slate-400 font-mono\" dateTime={dueDate}>\n          {dueDate}\n        </time>\n      </div>\n\n      <h3 className=\"text-sm font-semibold text-slate-100 group-hover:text-sky-400 transition-colors\">\n        {title}\n      </h3>\n\n      <footer className=\"flex items-center justify-between pt-2 border-t border-slate-800/80\">\n        <span className=\"text-xs text-slate-400\">Assigned: {assigneeName}</span>\n      </footer>\n    </article>\n  );\n}\n```\n\n## Code Explanation\n\n1. **`tailwind-merge` & `clsx` (`cn` helper)**: When passing dynamic classes via props (e.g., `p-4` with an override `p-6`), plain template string concatenation results in two conflicting classes in the DOM, leaving victory to stylesheet ordering. `twMerge` evaluates Tailwind rule conflicts and guarantees the right-most override wins (`p-6`).\n2. **Semantic Token Mapping**: By defining `surface.card` in `tailwind.config.ts`, we avoid hardcoding hex codes (`#111827`) across dozens of files. Changing brand identity requires modifying one central token configuration.\n\n## Common Mistakes & Best Practices\n\n- **Avoid String Interpolation for Dynamic Classes**:\n  ```tsx\n  // DANGEROUS: JIT scanner cannot evaluate dynamic string assembly at build time!\n  const color = 'red';\n  <div className={`bg-${color}-500`} /> \n\n  // CORRECT: Complete static class strings mapped via lookup objects\n  const colorMap = { red: 'bg-red-500', blue: 'bg-blue-500' };\n  <div className={colorMap[color]} />\n  ```\n- **Avoid `@apply` Overuse**: Do not use `@apply` to recreate traditional CSS classes for every component. Doing so reintroduces large CSS bundles and destroys the utility benefits of Tailwind. Extract reusable UI components (React/Next.js) instead of CSS abstractions.\n\n## Hands-On Exercise\n1. Configure Tailwind custom color tokens for brand status states (`backlog`, `todo`, `in_progress`, `review`, `done`).\n2. Build a reusable Badge component with variant props mapped via `cva` (class-variance-authority) or `cn`.\n\n## Knowledge Check\n1. **Why does Tailwind JIT not produce styles for `className={`text-${color}-500`}`?**  \n   *Answer*: The JIT compiler uses raw regex token scanning on source files without evaluating runtime JavaScript expressions. It requires unbroken string literals like `'text-blue-500'` to generate the corresponding CSS rule.\n2. **What problem does `tailwind-merge` solve in component libraries?**  \n   *Answer*: It resolves conflicting Tailwind utility classes (e.g., `px-2` vs `px-4`) so the caller's override class consistently replaces the component's default class regardless of CSS declaration order.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l05",
            "title": "JavaScript ES6+ and Modern Language Features",
            "slug": "javascript-es6-and-modern-language-features",
            "duration": "55 min",
            "order": 5,
            "content": "## Introduction\n\nJavaScript has evolved from a lightweight client-side scripting language into a sophisticated, multi-paradigm language powering enterprise distributed systems and full-stack runtimes. Understanding modern ECMAScript features (ES6 through ES2024) is not about memorizing syntax sugar; it is about writing predictable, immutably structured, and memory-conscious software.\n\nIn Next.js and React ecosystems, modern language mechanics\u2014such as prototype inheritance, object destructuring with default parameters, lexical scoping (`let`/`const` closures), `WeakMap` garbage collection semantics, and `Proxy` objects\u2014form the runtime machinery behind reactive state management and data mutations.\n\n## Core Concepts & Internal Architecture\n\n### 1. Lexical Scope, Hoisting and Temporal Dead Zone (TDZ)\nUnlike `var` which is function-scoped and hoisted with an initial value of `undefined`, `let` and `const` are block-scoped. During JavaScript engine compilation (e.g., Google V8 Ignition), bindings for `let` and `const` are recognized, but accessing them before their explicit declaration line throws a `ReferenceError`. This temporal window is the **Temporal Dead Zone (TDZ)**.\n\n### 2. Nullish Coalescing (`??`) vs Logical OR (`||`)\nThe logical OR operator (`||`) checks for *falsy* values (`false`, `0`, `\"\"`, `null`, `undefined`, `NaN`).\nThe nullish coalescing operator (`??`) strictly evaluates *nullish* values (`null` and `undefined`).\nIn data modeling, when an integer count is `0` (e.g., `task.completedSubtasks = 0`), using `task.completedSubtasks || 1` incorrectly evaluates to `1`, whereas `task.completedSubtasks ?? 1` preserves the valid `0` count.\n\n```\n+--------------------+-------------------+--------------------+\n| Expression         | With Logical OR   | With Nullish (??)  |\n+--------------------+-------------------+--------------------+\n| 0 ?? 10            | 10 (Falsy)        | 0 (Not nullish)    |\n| \"\" ?? \"Default\"    | \"Default\" (Falsy) | \"\" (Not nullish)   |\n| false ?? true      | true (Falsy)      | false (Not nullish)|\n| null ?? \"Fallback\" | \"Fallback\"        | \"Fallback\"         |\n+--------------------+-------------------+--------------------+\n```\n\n### 3. Proxies and Metaprogramming\nA `Proxy` wraps a target object, intercepting low-level operations (property access, assignment, function invocation) through trap handlers. This is the exact mechanism libraries like Immer, Vue 3, and Prisma use for change tracking.\n\n## Practical Implementation: TaskForge Reactive Audit Log Store with Proxy\n\n```javascript\n// File: src/lib/auditTracker.js\nexport function createAuditedStore(initialState, onAuditLog) {\n  const auditLogs = [];\n\n  const handler = {\n    get(target, prop, receiver) {\n      if (prop === '__auditLogs') {\n        return Object.freeze([...auditLogs]);\n      }\n      const value = Reflect.get(target, prop, receiver);\n      if (typeof value === 'object' && value !== null) {\n        return new Proxy(value, handler);\n      }\n      return value;\n    },\n\n    set(target, prop, value, receiver) {\n      const oldValue = target[prop];\n      if (oldValue !== value) {\n        const logEntry = {\n          timestamp: new Date().toISOString(),\n          property: String(prop),\n          previous: oldValue,\n          current: value,\n        };\n        auditLogs.push(logEntry);\n        if (typeof onAuditLog === 'function') {\n          onAuditLog(logEntry);\n        }\n      }\n      return Reflect.set(target, prop, value, receiver);\n    },\n  };\n\n  return new Proxy({ ...initialState }, handler);\n}\n\n// Example usage in TaskForge project state\nconst task = createAuditedStore(\n  { id: 'task-101', title: 'Setup PostgreSQL Prisma schema', status: 'TODO', estimateHours: 4 },\n  (log) => console.log(`[AUDIT EVENT] ${log.property}: ${log.previous} -> ${log.current}`)\n);\n\ntask.status = 'IN_PROGRESS';\ntask.estimateHours = 6;\nconsole.log('Complete mutation trail:', task.__auditLogs);\n```\n\n## Common Mistakes & Best Practices\n\n- **Shallow vs Deep Object Copying**: Object spread (`{ ...project }`) performs only a shallow copy. Modifying nested properties mutates the original object reference. Use native `structuredClone(project)` for true deep immutable cloning.\n- **WeakMap for Memory Safety**: Use `WeakMap` when associating metadata with DOM nodes or cache keys. Keys are weakly referenced, allowing garbage collection to reclaim memory automatically when the target object is dereferenced.\n\n## Hands-On Exercise\n1. Implement a memoize function using `Map` that caches results of an expensive calculation based on argument serialization.\n\n## Knowledge Check\n1. **Why is `structuredClone()` preferred over `JSON.parse(JSON.stringify(obj))`?**  \n   *Answer*: `structuredClone` correctly handles cyclic references, Maps, Sets, Dates, and ArrayBuffers without silently stripping `undefined`, functions, or corrupting Date objects into ISO strings.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l06",
            "title": "Asynchronous JavaScript, Promises and Event Loop",
            "slug": "asynchronous-javascript-promises-and-event-loop",
            "duration": "60 min",
            "order": 6,
            "content": "## Introduction\n\nJavaScript is single-threaded: it has one call stack and one memory heap. Yet it handles thousands of concurrent HTTP requests, database queries, and UI events without blocking. This non-blocking concurrency is not achieved by multi-threading inside the JavaScript engine, but by offloading asynchronous operations to runtime host environments (the Browser Web APIs or Node.js `libuv` C library) and orchestrating execution via the **Event Loop**.\n\nWhen writing full-stack applications in Node.js and Next.js, race conditions, unhandled promise rejections, and CPU starvation happen when engineers do not understand the precise microtask prioritization between `Promise.then`, `process.nextTick`, `setTimeout`, and I/O polling.\n\n## Core Concepts & Internal Architecture\n\n```\nExecution Priority Hierarchy:\n1. Synchronous Call Stack\n2. Microtask Queue (Promise.then, queueMicrotask, process.nextTick) -> DRAINED COMPLETELY\n3. Render Phase (Browser Paint / Layout)\n4. Macrotask Queue (setTimeout, setInterval, I/O callbacks) -> ONE PER TICK\n```\n\n## Practical Implementation: TaskForge Batch Task Fetcher with Concurrency Limiter\n\n```typescript\n// File: src/lib/concurrencyPool.ts\nexport type TaskWorker<T> = () => Promise<T>;\n\nexport async function runWithConcurrencyLimit<T>(\n  workers: TaskWorker<T>[],\n  limit: number = 5\n): Promise<T[]> {\n  const results: T[] = new Array(workers.length);\n  let currentIndex = 0;\n\n  async function executeNext(): Promise<void> {\n    while (currentIndex < workers.length) {\n      const index = currentIndex++;\n      const worker = workers[index];\n      try {\n        results[index] = await worker();\n      } catch (error) {\n        console.error(`Task execution failed at index ${index}:`, error);\n        throw error;\n      }\n    }\n  }\n\n  const pool = Array.from({ length: Math.min(limit, workers.length) }, () => executeNext());\n  await Promise.all(pool);\n  return results;\n}\n```\n\n## Common Mistakes & Best Practices\n- **Never use `forEach` with async callbacks**: `Array.prototype.forEach` executes synchronous iteration and ignores returned Promises, causing code after the loop to execute before the asynchronous operations settle. Use `for...of` or `Promise.all(array.map(...))` instead.\n\n## Knowledge Check\n1. **Why does microtask queue starvation freeze the browser UI?**  \n   *Answer*: The browser render step runs only *after* the microtask queue is completely drained. If microtasks continuously spawn new microtasks, the event loop remains trapped in the microtask phase and never yields to rendering or user inputs.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-01-3",
        "title": "Module 3: TypeScript Fundamentals",
        "order": 3,
        "lessons": [
          {
            "id": "p1-l07",
            "title": "TypeScript Fundamentals and Advanced Generics",
            "slug": "typescript-fundamentals-and-advanced-generics",
            "duration": "60 min",
            "order": 7,
            "content": "## Introduction\n\nTypeScript is a statically typed superset of JavaScript that compiles down to clean, idiomatic JavaScript. In large-scale enterprise development, TypeScript is not a documentation tool; it is a compile-time theorem prover that enforces domain invariants across the full stack\u2014from Prisma database models to Next.js API route handlers down to React component props.\n\nWriting effective TypeScript requires moving beyond basic primitive annotations into generic type programming: conditional types, mapped types, template literal types, and type narrowing via discriminated unions.\n\n## Practical Implementation: TaskForge Type-Safe Event Bus & Entity Mapper\n\n```typescript\n// File: src/types/taskforge.ts\nexport type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';\nexport type TaskStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';\n\nexport interface TaskEntity {\n  id: string;\n  projectId: string;\n  title: string;\n  description: string | null;\n  priority: TaskPriority;\n  status: TaskStatus;\n  orderIndex: number;\n  createdAt: Date;\n  updatedAt: Date;\n}\n\nexport type TaskUpdatePayload = {\n  id: string;\n} & Partial<Omit<TaskEntity, 'id' | 'createdAt' | 'updatedAt'>>;\n\nexport type EntityName = 'task' | 'project' | 'workspace' | 'organization';\nexport type ActionVerb = 'created' | 'updated' | 'deleted' | 'archived';\nexport type AuditEventName = `${EntityName}.${ActionVerb}`;\n\nexport interface ApiResponse<TData, TError = string> {\n  success: boolean;\n  data: TData | null;\n  error: TError | null;\n  metadata: {\n    timestamp: string;\n    correlationId: string;\n  };\n}\n```\n\n## Knowledge Check\n1. **What is the practical purpose of Discriminated Unions in TypeScript?**  \n   *Answer*: They allow safe type narrowing using a common literal tag property, preventing access to invalid properties across union variants.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l08",
            "title": "React Components, Props and State",
            "slug": "react-components-props-and-state",
            "duration": "55 min",
            "order": 8,
            "content": "## Introduction\n\nReact's programming model treats user interfaces as a pure function of state: `UI = f(State)`. Understanding component boundaries, one-way data flow, prop drilling mitigations, and the mechanics of state batching is essential for building robust interfaces that avoid unnecessary re-renders.\n\nBehind React components lies the **Fiber Reconciler**: a virtual DOM representation that pauses, prioritizes, and batches tree updates to maintain a smooth 60fps frame rate during heavy data operations.\n\n## Practical Implementation: TaskForge Task Item Component\n\n```tsx\n// File: src/components/tasks/TaskItem.tsx\n'use client';\n\nimport React, { useState } from 'react';\nimport { TaskEntity } from '@/types/taskforge';\n\ninterface TaskItemProps {\n  task: TaskEntity;\n  onStatusChange: (taskId: string, newStatus: TaskEntity['status']) => Promise<void>;\n  onDelete: (taskId: string) => Promise<void>;\n}\n\nexport function TaskItem({ task, onStatusChange, onDelete }: TaskItemProps) {\n  const [isUpdating, setIsUpdating] = useState<boolean>(false);\n\n  const handleToggle = async () => {\n    setIsUpdating(true);\n    try {\n      const nextStatus = task.status === 'DONE' ? 'TODO' : 'DONE';\n      await onStatusChange(task.id, nextStatus);\n    } finally {\n      setIsUpdating(false);\n    }\n  };\n\n  return (\n    <div className={`p-4 rounded-xl border transition-all ${task.status === 'DONE' ? 'bg-slate-900/40 border-slate-800 opacity-60' : 'bg-slate-900 border-slate-700'}`}>\n      <label className=\"flex items-center gap-3 cursor-pointer\">\n        <input\n          type=\"checkbox\"\n          checked={task.status === 'DONE'}\n          disabled={isUpdating}\n          onChange={handleToggle}\n          className=\"w-4 h-4 rounded text-sky-500\"\n        />\n        <span className={`text-sm ${task.status === 'DONE' ? 'line-through text-slate-500' : 'text-slate-100'}`}>\n          {task.title}\n        </span>\n      </label>\n    </div>\n  );\n}\n```\n\n## Knowledge Check\n1. **Why must props be treated as immutable?**  \n   *Answer*: Props are inputs to pure rendering functions. Mutating props directly bypasses React's reconciliation diffing and causes silent rendering inconsistencies.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l09",
            "title": "React Hooks and Component Lifecycle",
            "slug": "react-hooks-and-component-lifecycle",
            "duration": "60 min",
            "order": 9,
            "content": "## Introduction\n\nReact Hooks, introduced in React 16.8, replaced class components with functional state primitives. However, hooks are not magic: they rely on an internal singly linked list managed by the Fiber node corresponding to the active component instance.\n\nMastering hooks requires understanding the exact dependency array synchronization rules of `useEffect`, avoiding stale closure traps, managing non-rendering mutable values via `useRef`, and applying performance memoization (`useMemo`, `useCallback`) strictly where profiling confirms tangible benefits.\n\n## Practical Implementation: TaskForge Custom Keyboard Shortcut Hook\n\n```tsx\n// File: src/hooks/useKeyboardShortcut.ts\n'use client';\n\nimport { useEffect, useRef } from 'react';\n\ntype KeyCombo = {\n  key: string;\n  ctrlKey?: boolean;\n  metaKey?: boolean;\n};\n\nexport function useKeyboardShortcut(combo: KeyCombo, callback: (e: KeyboardEvent) => void) {\n  const callbackRef = useRef(callback);\n\n  useEffect(() => {\n    callbackRef.current = callback;\n  }, [callback]);\n\n  useEffect(() => {\n    function handleKeyDown(event: KeyboardEvent) {\n      const matchKey = event.key.toLowerCase() === combo.key.toLowerCase();\n      const matchCtrl = combo.ctrlKey ? event.ctrlKey : true;\n      const matchMeta = combo.metaKey ? event.metaKey : true;\n\n      if (matchKey && matchCtrl && matchMeta) {\n        event.preventDefault();\n        callbackRef.current(event);\n      }\n    }\n\n    window.addEventListener('keydown', handleKeyDown);\n    return () => window.removeEventListener('keydown', handleKeyDown);\n  }, [combo.key, combo.ctrlKey, combo.metaKey]);\n}\n```\n\n## Knowledge Check\n1. **Why does mutating `ref.current` never trigger a re-render?**  \n   *Answer*: A ref is a stable object reference that persists across renders. Mutating its `.current` property does not notify React's reconciliation scheduler.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-01-4",
        "title": "Module 4: Advanced React State Management",
        "order": 4,
        "lessons": [
          {
            "id": "p1-l10",
            "title": "Advanced React State Management and Context",
            "slug": "advanced-react-state-management-and-context",
            "duration": "55 min",
            "order": 10,
            "content": "## Introduction\n\nAs applications scale from single-view prototypes to enterprise platforms like TaskForge, managing shared client state across dozens of nested components becomes a primary architectural challenge. While React's Context API provides a built-in mechanism for dependency injection and propagating values down the component tree without prop drilling, naive implementations can cause catastrophic performance degradation by re-rendering entire component subtrees whenever any part of a context value changes.\n\nEnterprise state management relies on **state co-location**, structured state machines using `useReducer`, splitting context by update frequency, and integrating atomic state stores via `useSyncExternalStore`.\n\n## Practical Implementation: TaskForge Task Workspace Reducer & Split Context\n\n```tsx\n// File: src/context/WorkspaceContext.tsx\n'use client';\n\nimport React, { createContext, useContext, useReducer, ReactNode, Dispatch } from 'react';\nimport { TaskEntity, TaskStatus } from '@/types/taskforge';\n\ninterface WorkspaceState {\n  tasks: TaskEntity[];\n  activeFilter: TaskStatus | 'ALL';\n}\n\ntype WorkspaceAction =\n  | { type: 'SET_TASKS'; payload: TaskEntity[] }\n  | { type: 'MOVE_TASK'; payload: { taskId: string; newStatus: TaskStatus } };\n\nfunction workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {\n  switch (action.type) {\n    case 'SET_TASKS':\n      return { ...state, tasks: action.payload };\n    case 'MOVE_TASK':\n      return {\n        ...state,\n        tasks: state.tasks.map((task) =>\n          task.id === action.payload.taskId ? { ...task, status: action.payload.newStatus } : task\n        ),\n      };\n    default:\n      return state;\n  }\n}\n\nconst WorkspaceStateContext = createContext<WorkspaceState | null>(null);\nconst WorkspaceDispatchContext = createContext<Dispatch<WorkspaceAction> | null>(null);\n\nexport function WorkspaceProvider({ children }: { children: ReactNode }) {\n  const [state, dispatch] = useReducer(workspaceReducer, { tasks: [], activeFilter: 'ALL' });\n  return (\n    <WorkspaceStateContext.Provider value={state}>\n      <WorkspaceDispatchContext.Provider value={dispatch}>\n        {children}\n      </WorkspaceDispatchContext.Provider>\n    </WorkspaceStateContext.Provider>\n  );\n}\n\nexport const useWorkspaceState = () => useContext(WorkspaceStateContext)!;\nexport const useWorkspaceDispatch = () => useContext(WorkspaceDispatchContext)!;\n```\n\n## Knowledge Check\n1. **Why does splitting context into State and Dispatch prevent unnecessary renders?**  \n   *Answer*: Components that only trigger actions (using `dispatch`) will never re-render when state changes because the dispatch reference is completely stable.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l11",
            "title": "React Server Components Architecture",
            "slug": "react-server-components-architecture",
            "duration": "60 min",
            "order": 11,
            "content": "## Introduction\n\nReact Server Components (RSC) represent the most significant paradigm shift in frontend architecture since the introduction of React itself. Historically, React applications faced an inescapable compromise: either download large client-side JavaScript bundles to enable dynamic components (Single Page Applications) or render static HTML on the server that sacrifices client interactivity (traditional SSR).\n\nReact Server Components resolve this tension by partitioning components into two execution environments: **Server Components** that execute exclusively on the server with zero client bundle footprint and direct access to databases and backend filesystems, and **Client Components** that hydrate in the browser to handle user interactivity and state.\n\n## Core Concepts & Internal Architecture\n\n```\nRSC Execution and Serialization Pipeline:\n\n[Server Environment: Next.js Node/Edge]\n+-------------------------------------------------------------+\n| Server Component: async function ProjectDashboard()         |\n| Direct DB Query: const tasks = await prisma.task.findMany() |\n| Render JSX: <TaskBoard tasks={tasks} />                     |\n+-------------------------------------------------------------+\n                               |\n                               v\n                     RSC Payload Serialization\n          (Special JSON-like stream of UI virtual tree)\n                               |\n                               v\n[Client Environment: Browser React Runtime]\n+-------------------------------------------------------------+\n| React Reconciler reads RSC Stream                           |\n| Merges Server Tree with Client Interactive Components       |\n| Hydrates ONLY components marked with 'use client'           |\n+-------------------------------------------------------------+\n```\n\n## Practical Implementation: TaskForge Server Component with Direct Database Access\n\n```tsx\n// File: src/app/projects/[slug]/page.tsx\nimport React, { Suspense } from 'react';\nimport { notFound } from 'next/navigation';\nimport prisma from '@/lib/prisma';\nimport { TaskBoard } from '@/components/tasks/TaskBoard';\n\ninterface ProjectPageProps {\n  params: { slug: string };\n}\n\nexport default async function ProjectPage({ params }: ProjectPageProps) {\n  const project = await prisma.project.findUnique({\n    where: { slug: params.slug },\n    include: {\n      tasks: {\n        orderBy: { orderIndex: 'asc' },\n        include: { assignees: { include: { user: true } } },\n      },\n    },\n  });\n\n  if (!project) notFound();\n\n  return (\n    <div className=\"flex flex-col h-full p-6\">\n      <header className=\"mb-6\">\n        <h1 className=\"text-2xl font-bold text-white\">{project.name}</h1>\n      </header>\n      <TaskBoard initialTasks={project.tasks} projectId={project.id} />\n    </div>\n  );\n}\n```\n\n## Knowledge Check\n1. **Do Server Components add code to the client bundle?**  \n   *Answer*: No. Server Components run exclusively on the server. Only their serialized virtual DOM output and props are streamed to the client, keeping the client bundle size at 0 KB for that component.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l12",
            "title": "Next.js App Router and Project Architecture",
            "slug": "nextjs-app-router-and-project-architecture",
            "duration": "55 min",
            "order": 12,
            "content": "## Introduction\n\nThe Next.js App Router shifts routing from arbitrary client component switching to a file-system-driven hierarchy. Each directory in the `src/app` tree represents a route segment mapped to a URL pathname.\n\nFor enterprise platforms like TaskForge, understanding specialized file conventions (`layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`) and route groups `(dashboard)` is critical for clean code separation, persistent layout state, and instant page transitions.\n\n## Practical Implementation: TaskForge App Router Layout & Error Boundary\n\n```tsx\n// File: src/app/(dashboard)/layout.tsx\nimport React, { ReactNode } from 'react';\nimport { redirect } from 'next/navigation';\nimport { getServerSession } from '@/lib/auth';\nimport { WorkspaceSidebar } from '@/components/navigation/WorkspaceSidebar';\n\nexport default async function DashboardLayout({ children }: { children: ReactNode }) {\n  const session = await getServerSession();\n  if (!session) redirect('/login');\n\n  return (\n    <div className=\"flex h-screen bg-slate-950 text-slate-100\">\n      <WorkspaceSidebar user={session.user} />\n      <main className=\"flex-1 overflow-y-auto\">{children}</main>\n    </div>\n  );\n}\n```\n\n## Knowledge Check\n1. **Why must `error.tsx` be a Client Component?**  \n   *Answer*: Error boundaries in React must catch client-side errors and provide interactive recovery mechanisms (like the `reset()` callback), requiring browser event handlers.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-01-5",
        "title": "Module 5: Server Components vs Client Components",
        "order": 5,
        "lessons": [
          {
            "id": "p1-l13",
            "title": "Server Components vs Client Components",
            "slug": "server-components-vs-client-components",
            "duration": "50 min",
            "order": 13,
            "content": "## Introduction\n\nArchitectural excellence requires an intentional composition strategy: using Server Components for data fetching, backend credential access, and static layout generation, while carving out minimal Client Component boundaries strictly for state, browser APIs, and event listeners.\n\n## Comparison Matrix\n- **Server Components**: Run only on server, 0 KB bundle, direct DB/file access, can keep secret keys, no React hooks, no browser APIs.\n- **Client Components**: Hydrate in browser, bundle cost proportional to imports, cannot directly query DB, has full access to `useState`, `useEffect`, and DOM events.\n\n## Practical Implementation: TaskForge Kanban Container Pattern\n\n```tsx\n// File: src/components/tasks/KanbanContainer.tsx\n'use client';\n\nimport React, { useState, ReactNode } from 'react';\n\nexport function KanbanContainer({ children, totalCount }: { children: ReactNode; totalCount: number }) {\n  const [isCompact, setIsCompact] = useState(false);\n\n  return (\n    <div className=\"flex flex-col gap-4\">\n      <div className=\"flex justify-between items-center\">\n        <span className=\"text-xs text-slate-400 font-mono\">Tasks: {totalCount}</span>\n        <button\n          onClick={() => setIsCompact(!isCompact)}\n          className=\"text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:text-white\"\n        >\n          {isCompact ? 'Expanded' : 'Compact'}\n        </button>\n      </div>\n      <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${isCompact ? 'gap-2' : 'gap-4'}`}>\n        {children}\n      </div>\n    </div>\n  );\n}\n```\n\n## Knowledge Check\n1. **Can a Client Component render a Server Component?**  \n   *Answer*: Yes, but only when the Server Component is passed as a prop (such as `children`) to the Client Component from a parent Server Component.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l14",
            "title": "Server Actions, Forms and Data Mutations",
            "slug": "server-actions-forms-and-data-mutations",
            "duration": "60 min",
            "order": 14,
            "content": "## Introduction\n\nNext.js Server Actions unify data mutation with the component tree. An asynchronous function marked with `'use server'` executes securely on the server and integrates directly with HTML `<form action={...}>`, `useActionState`, and `useOptimistic`.\n\n## Practical Implementation: TaskForge Task Creation Server Action\n\n```typescript\n// File: src/actions/taskActions.ts\n'use server';\n\nimport { revalidatePath } from 'next/cache';\nimport prisma from '@/lib/prisma';\nimport { z } from 'zod';\nimport { getServerSession } from '@/lib/auth';\n\nconst CreateTaskSchema = z.object({\n  projectId: z.string().uuid(),\n  title: z.string().min(3).max(100),\n  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),\n});\n\nexport async function createTaskAction(prevState: any, formData: FormData) {\n  const session = await getServerSession();\n  if (!session) return { success: false, message: 'Unauthorized' };\n\n  const parsed = CreateTaskSchema.safeParse({\n    projectId: formData.get('projectId'),\n    title: formData.get('title'),\n    priority: formData.get('priority'),\n  });\n\n  if (!parsed.success) {\n    return { success: false, errors: parsed.error.flatten().fieldErrors };\n  }\n\n  await prisma.task.create({\n    data: {\n      projectId: parsed.data.projectId,\n      title: parsed.data.title,\n      priority: parsed.data.priority,\n      status: 'TODO',\n      createdById: session.user.id,\n    },\n  });\n\n  revalidatePath(`/projects/${parsed.data.projectId}`);\n  return { success: true, message: 'Task created!' };\n}\n```\n\n## Knowledge Check\n1. **What is progressive enhancement in Server Actions?**  \n   *Answer*: It allows HTML `<form>` submissions to successfully send mutations to the server even if JavaScript has not loaded in the client browser.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l15",
            "title": "Data Fetching, Caching and Revalidation",
            "slug": "data-fetching-caching-and-revalidation",
            "duration": "60 min",
            "order": 15,
            "content": "## Introduction\n\nNext.js App Router provides a 4-tier caching model: Request Memoization, Data Cache, Full Route Cache, and Router Cache. Fine-grained on-demand revalidation using `revalidateTag` allows near-instant response times while guaranteeing data freshness.\n\n## Practical Implementation: TaskForge Cached Metrics Function\n\n```typescript\n// File: src/lib/dataAccess.ts\nimport 'server-only';\nimport { unstable_cache } from 'next/cache';\nimport prisma from '@/lib/prisma';\n\nexport const getProjectMetrics = unstable_cache(\n  async (projectId: string) => {\n    const total = await prisma.task.count({ where: { projectId } });\n    const done = await prisma.task.count({ where: { projectId, status: 'DONE' } });\n    return { total, done, completionRate: total > 0 ? Math.round((done / total) * 100) : 0 };\n  },\n  ['project-metrics-key'],\n  { revalidate: 300, tags: ['project-metrics'] }\n);\n```\n\n## Knowledge Check\n1. **How does `revalidateTag` differ from `revalidatePath`?**  \n   *Answer*: `revalidateTag` purges only cache entries tagged with that specific string identifier across all routes, whereas `revalidatePath` invalidates all cached data associated with a specific URL route path.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-01-6",
        "title": "Module 6: Suspense, Streaming",
        "order": 6,
        "lessons": [
          {
            "id": "p1-l16",
            "title": "Suspense, Streaming and Loading States",
            "slug": "suspense-streaming-and-loading-states",
            "duration": "55 min",
            "order": 16,
            "content": "## Introduction\n\nStreaming server-side rendering breaks page rendering down into independent chunks over HTTP chunked transfer encoding. Static shells render in under 50ms, while heavy asynchronous queries stream in concurrently without blocking user interactions.\n\n## Practical Implementation: TaskForge Streaming Dashboard\n\n```tsx\n// File: src/app/dashboard/page.tsx\nimport React, { Suspense } from 'react';\nimport { QuickStatsWidget } from '@/components/dashboard/QuickStatsWidget';\nimport { TaskKanbanStream } from '@/components/dashboard/TaskKanbanStream';\n\nexport default function DashboardPage() {\n  return (\n    <div className=\"p-8 space-y-8 max-w-7xl mx-auto\">\n      <h1 className=\"text-2xl font-bold text-white\">Workspace Overview</h1>\n      <Suspense fallback={<div className=\"h-24 bg-slate-900 animate-pulse rounded-2xl\" />}>\n        <QuickStatsWidget />\n      </Suspense>\n      <Suspense fallback={<div className=\"h-96 bg-slate-900 animate-pulse rounded-3xl\" />}>\n        <TaskKanbanStream />\n      </Suspense>\n    </div>\n  );\n}\n```\n\n## Knowledge Check\n1. **What is selective hydration in React 18?**  \n   *Answer*: It allows React to prioritize hydrating the specific component the user interacts with (e.g., clicking a button) before background hydration finishes on the rest of the page.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l17",
            "title": "SEO, Metadata and Accessibility",
            "slug": "seo-metadata-and-accessibility",
            "duration": "55 min",
            "order": 17,
            "content": "## Introduction\n\nSearch Engine Optimization (SEO) and Accessibility (a11y) ensure web applications are discoverable and usable by search engine crawlers and assistive technologies alike.\n\n## Practical Implementation: TaskForge Dynamic Metadata Generator\n\n```tsx\n// File: src/app/projects/[slug]/page.tsx\nimport type { Metadata } from 'next';\nimport prisma from '@/lib/prisma';\n\nexport async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {\n  const project = await prisma.project.findUnique({\n    where: { slug: params.slug },\n    select: { name: true, description: true },\n  });\n\n  if (!project) return { title: 'Project Not Found | TaskForge' };\n\n  return {\n    title: `${project.name} | TaskForge Project Management`,\n    description: project.description || 'Enterprise project workspace.',\n    openGraph: {\n      title: project.name,\n      description: project.description || 'Enterprise project workspace.',\n      siteName: 'TaskForge',\n    },\n  };\n}\n```\n\n## Knowledge Check\n1. **Why is a canonical link tag important?**  \n   *Answer*: Canonical tags specify the authoritative primary URL for a page, preventing duplicate content penalties when multiple URLs or tracking parameters point to the same content.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p1-l18",
            "title": "Frontend Performance and Web Security",
            "slug": "frontend-performance-and-web-security",
            "duration": "60 min",
            "order": 18,
            "content": "## Introduction\n\nThis capstone lesson of Pillar 01 equips you with production-proven methodologies for optimizing **Largest Contentful Paint (LCP)**, **Interaction to Next Paint (INP)**, and **Cumulative Layout Shift (CLS)**, while implementing a strict **Content Security Policy (CSP)** and secure sanitization pipelines.\n\n## Practical Implementation: TaskForge CSP Middleware\n\n```typescript\n// File: src/middleware.ts\nimport { NextResponse } from 'next/server';\nimport type { NextRequest } from 'next/server';\n\nexport function middleware(request: NextRequest) {\n  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');\n  const cspHeader = `\n    default-src 'self';\n    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';\n    style-src 'self' 'nonce-${nonce}';\n    img-src 'self' blob: data: https://avatars.githubusercontent.com;\n    object-src 'none';\n    frame-ancestors 'none';\n  `.replace(/\\s{2,}/g, ' ').trim();\n\n  const response = NextResponse.next();\n  response.headers.set('Content-Security-Policy', cspHeader);\n  response.headers.set('X-Content-Type-Options', 'nosniff');\n  response.headers.set('X-Frame-Options', 'DENY');\n  return response;\n}\n```\n\n## Knowledge Check\n1. **How does `frame-ancestors 'none'` protect against clickjacking?**  \n   *Answer*: It prevents your site from being embedded inside an `<iframe>` on any third-party domain, blocking attackers from overlaying hidden click targets on your UI.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      }
    ]
  },
  {
    "id": "c-be-102",
    "title": "PILLAR 02: Backend & REST APIs",
    "slug": "backend-engineering",
    "description": "Node.js architecture, layered Express architecture, JWT rotation, Zod validation, and rate limiting.",
    "track": "BACKEND",
    "difficulty": "ADVANCED",
    "duration": "50 Hours",
    "rating": 4.98,
    "modulesCount": 6,
    "lessonsCount": 16,
    "modules": [
      {
        "id": "m-pillar-02-1",
        "title": "Module 1: Node.js Architecture",
        "order": 1,
        "lessons": [
          {
            "id": "p2-l01",
            "title": "Node.js Architecture and Runtime Fundamentals",
            "slug": "nodejs-architecture-and-runtime-fundamentals",
            "duration": "55 min",
            "order": 1,
            "content": "## Introduction\n\nNode.js is an asynchronous, event-driven JavaScript runtime built on Google Chrome's V8 engine and the multi-platform C library `libuv`. Prior to Node.js, enterprise server software relied heavily on multi-threaded thread-per-request models (like Apache HTTP or Java Servlets), where each concurrent connection consumed a dedicated OS thread with 1MB-8MB of stack memory, quickly exhausting server RAM under high concurrency (the C10K problem).\n\nNode.js solved this by handling thousands of concurrent connections on a single main thread, delegating blocking system operations (file I/O, DNS resolution, cryptographic hashing, compression) to an underlying OS thread pool managed by `libuv`.\n\n## Core Concepts & Internal Architecture\n\n```\nNode.js Runtime Architecture:\n+-------------------------------------------------------------+\n| Application Code (JavaScript / TypeScript Modules)          |\n+-------------------------------------------------------------+\n| Node.js Standard Library (fs, http, crypto, stream, net)   |\n+-------------------------------------------------------------+\n| Node.js C++ Bindings (V8 C++ API bridge)                    |\n+------------------------------+------------------------------+\n| V8 JavaScript Engine         | libuv Asynchronous I/O Engine|\n| - JIT Compilation (Ignition) | - Event Loop (6 Phases)      |\n| - Garbage Collection (Scav)  | - Thread Pool (Default: 4)   |\n| - Call Stack & Memory Heap   | - Non-blocking sockets (epoll)\n+------------------------------+------------------------------+\n| Operating System Kernel (Linux epoll / macOS kqueue / Windows IOCP)\n+-------------------------------------------------------------+\n```\n\n### The 6 Event Loop Phases of `libuv`\nIn every iteration (tick) of the event loop, `libuv` processes six sequential FIFO callback queues:\n1. **Timers**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`.\n2. **Pending Callbacks**: Executes I/O callbacks deferred from the previous loop iteration (e.g., system TCP errors).\n3. **Idle, Prepare**: Used exclusively by internal Node.js subsystems.\n4. **Poll Phase**: Retrieves new I/O events, reads socket buffers, and executes I/O related callbacks. If the queue is empty, the event loop blocks and waits for incoming network connections.\n5. **Check Phase**: Executes callbacks registered by `setImmediate()`.\n6. **Close Callbacks**: Executes socket destruction callbacks (e.g. `socket.on('close', ...)`).\n\n## Practical Implementation: TaskForge Non-Blocking Streaming Export\n\nWhen a workspace admin exports a 200MB audit log CSV in TaskForge, reading the entire file into memory with `fs.readFile()` will allocate a 200MB Buffer, causing severe memory spikes and V8 heap exhaustion. We implement a non-blocking backpressure-aware Node.js Stream:\n\n```typescript\n// File: src/services/exportService.ts\nimport fs from 'node:fs';\nimport { pipeline } from 'node:stream/promises';\nimport { Transform } from 'node:stream';\nimport type { Response } from 'express';\n\nexport async function streamAuditLogsToClient(\n  sourceLogPath: string,\n  res: Response,\n  workspaceId: string\n): Promise<void> {\n  // Set streaming HTTP headers\n  res.setHeader('Content-Type', 'text/csv');\n  res.setHeader('Content-Disposition', `attachment; filename=\"audit-logs-${workspaceId}.csv\"`);\n  res.setHeader('Transfer-Encoding', 'chunked');\n\n  // Readable file stream with small 64KB highWaterMark chunks\n  const fileReadStream = fs.createReadStream(sourceLogPath, {\n    highWaterMark: 64 * 1024,\n    encoding: 'utf-8',\n  });\n\n  // Transform stream filtering logs for the specific workspace\n  const workspaceFilterStream = new Transform({\n    transform(chunk: string, encoding, callback) {\n      const lines = chunk.split('\n');\n      const filtered = lines.filter((line) => line.includes(workspaceId)).join('\n') + '\n';\n      callback(null, filtered);\n    },\n  });\n\n  // pipeline handles automatic error cleanup and backpressure management\n  await pipeline(fileReadStream, workspaceFilterStream, res);\n}\n```\n\n## Knowledge Check\n1. **What is the default size of the `libuv` thread pool and how do you increase it?**  \n   *Answer*: The default size is 4 threads. It can be increased up to 1024 threads by setting the environment variable `UV_THREADPOOL_SIZE=16` before starting the Node.js process.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l02",
            "title": "Express.js Application Architecture",
            "slug": "expressjs-application-architecture",
            "duration": "55 min",
            "order": 2,
            "content": "## Introduction\n\nExpress.js is the minimalist, un-opinionated routing and middleware web framework of the Node.js ecosystem. Because Express provides virtually no structural constraints, inexperienced teams frequently construct monolithic \"fat router\" files where routing, request parsing, authorization, database queries, and response formatting are tangled inside a single 800-line anonymous callback.\n\nEnterprise backend engineering requires a **Layered Architecture (3-Tier / Clean Architecture)**:\n1. **Routing Layer**: Exposes endpoints and attaches middleware chains.\n2. **Controller Layer**: Extracts request params, validates inputs, and coordinates HTTP status codes.\n3. **Service Layer**: Pure domain logic and business transactions agnostic to HTTP.\n4. **Data Access Layer (Repository)**: Interacts directly with Prisma or SQL databases.\n\n```\nLayered Request Flow:\nClient Request -> [Middleware] -> [Controller] -> [Service] -> [Repository/Prisma] -> Database\n```\n\n## Practical Implementation: TaskForge Layered Controller & Service\n\n```typescript\n// File: src/services/taskService.ts\nimport prisma from '@/lib/prisma';\nimport { TaskEntity } from '@/types/taskforge';\n\nexport class TaskService {\n  async getTasksByProject(projectId: string, userId: string): Promise<TaskEntity[]> {\n    // Business rule: Verify workspace membership before fetching\n    const hasAccess = await prisma.project.findFirst({\n      where: {\n        id: projectId,\n        workspace: { organization: { members: { some: { userId } } } },\n      },\n    });\n\n    if (!hasAccess) {\n      throw new Error('FORBIDDEN_WORKSPACE_ACCESS');\n    }\n\n    return prisma.task.findMany({\n      where: { projectId },\n      orderBy: { orderIndex: 'asc' },\n    });\n  }\n}\n```\n\n## Knowledge Check\n1. **Why should business logic never be written inside Express route handlers?**  \n   *Answer*: Route handlers are tightly coupled to HTTP `(req, res)` objects. Putting business logic in services allows the same business logic to be invoked by CLI scripts, background queues, and unit tests without mocking HTTP objects.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l03",
            "title": "HTTP Protocol and REST API Design",
            "slug": "http-protocol-and-rest-api-design",
            "duration": "50 min",
            "order": 3,
            "content": "## Introduction\n\nRepresentational State Transfer (REST) is an architectural style defined by Roy Fielding for designing decoupled, stateless network services. A properly designed REST API treats URLs as noun-based resource identifiers and uses standard HTTP verbs to specify operations.\n\nUnderstanding **idempotency** (an operation yielding the exact same server state whether executed once or ten times) is critical for distributed payment systems and fault-tolerant mutation retry pipelines.\n\n## HTTP Method Matrix\n- `GET`: Safe & Idempotent (Read resources)\n- `POST`: Neither Safe nor Idempotent (Create new subordinate resource)\n- `PUT`: Idempotent (Complete replacement of resource state)\n- `PATCH`: Non-Idempotent (Partial modification of resource state)\n- `DELETE`: Idempotent (Remove resource)\n\n## Knowledge Check\n1. **Why is PUT idempotent while POST is not?**  \n   *Answer*: Repeating `PUT /tasks/101` with a payload replaces task 101 with the exact same state every time. Repeating `POST /tasks` with a payload creates a new distinct task row on every request.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-02-2",
        "title": "Module 2: Middleware, Routing",
        "order": 2,
        "lessons": [
          {
            "id": "p2-l04",
            "title": "Middleware, Routing and Request Lifecycle",
            "slug": "middleware-routing-and-request-lifecycle",
            "duration": "55 min",
            "order": 4,
            "content": "## Introduction\n\nExpress middleware functions have access to the request object (`req`), response object (`res`), and the `next` function in the application's request-response cycle. Understanding how middleware chains operate sequentially, how `next(err)` bypasses downstream routes to enter error handlers, and how to inject correlation IDs across logs is fundamental to backend observability.\n\n## Practical Implementation: Correlation ID Middleware\n\n```typescript\n// File: src/middleware/correlationId.ts\nimport type { Request, Response, NextFunction } from 'express';\nimport crypto from 'node:crypto';\n\nexport function correlationIdMiddleware(req: Request, res: Response, next: NextFunction) {\n  const correlationId = (req.headers['x-correlation-id'] as string) || crypto.randomUUID();\n  req.headers['x-correlation-id'] = correlationId;\n  res.setHeader('X-Correlation-Id', correlationId);\n  next();\n}\n```\n\n## Knowledge Check\n1. **What happens if a middleware neither calls `next()` nor sends a response?**  \n   *Answer*: The client HTTP connection remains open and hangs indefinitely until the client or reverse proxy times out.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l05",
            "title": "Authentication and Password Security",
            "slug": "authentication-and-password-security",
            "duration": "60 min",
            "order": 5,
            "content": "## Introduction\n\nPassword security is the first line of defense in user authentication. Storing plaintext passwords or using fast hashing algorithms like MD5 or SHA-256 is an egregious security vulnerability: modern GPUs can test over 100 billion SHA-256 hashes per second.\n\nSecure authentication requires **memory-hard or CPU-intensive key derivation functions** (Argon2id, bcrypt, or PBKDF2 with 100,000+ iterations) paired with cryptographically secure random salts and constant-time string comparisons to eliminate timing attack vectors.\n\n## Practical Implementation: PBKDF2 with SHA-512 and Timing-Safe Verification\n\n```typescript\n// File: src/lib/passwordSecurity.ts\nimport crypto from 'node:crypto';\n\nconst ITERATIONS = 100_000;\nconst KEY_LEN = 64;\nconst DIGEST = 'sha512';\n\nexport function hashPassword(password: string): string {\n  const salt = crypto.randomBytes(16).toString('hex');\n  const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST).toString('hex');\n  return `pbkdf2$${salt}$${hash}`;\n}\n\nexport function verifyPassword(password: string, storedHash: string): boolean {\n  try {\n    const parts = storedHash.split('$');\n    if (parts.length !== 3) return false;\n    const [, salt, originalHash] = parts;\n    const testHash = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST).toString('hex');\n    return crypto.timingSafeEqual(Buffer.from(originalHash, 'hex'), Buffer.from(testHash, 'hex'));\n  } catch {\n    return false;\n  }\n}\n```\n\n## Knowledge Check\n1. **Why must `crypto.timingSafeEqual` be used to compare password hashes?**  \n   *Answer*: Standard `===` comparisons exit early on the first mismatched byte, allowing an attacker to measure microsecond latency differences to incrementally deduce the hash byte-by-byte.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l06",
            "title": "JWT Access Tokens and Refresh Token Rotation",
            "slug": "jwt-access-tokens-and-refresh-token-rotation",
            "duration": "60 min",
            "order": 6,
            "content": "## Introduction\n\nJSON Web Tokens (JWT) provide stateless, cryptographically verifiable claims between distributed services. However, traditional naive JWT implementations suffer a critical vulnerability: because JWTs are self-contained, revoking an access token before its expiration requires an external state lookup, defeating statelessness.\n\nThe industry-standard solution is **Refresh Token Rotation (RTR)**: short-lived access tokens (15 minutes) paired with single-use refresh tokens stored as hashed database records. If a stolen refresh token is re-used, the authentication server immediately invalidates the entire token lineage.\n\n## Practical Implementation: Refresh Token Rotation Engine\n\n```typescript\n// File: src/services/authService.ts\nimport crypto from 'node:crypto';\nimport prisma from '@/lib/prisma';\nimport { signJwt, verifyJwt } from '@/lib/auth';\n\nexport async function rotateRefreshToken(oldRefreshToken: string) {\n  const oldHash = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');\n  const session = await prisma.session.findFirst({ where: { refreshTokenHash: oldHash } });\n\n  // REPLAY ATTACK DETECTION: Token already rotated or revoked!\n  if (!session || session.expiresAt < new Date()) {\n    if (session) {\n      // Invalidate all sessions for this user due to detected reuse!\n      await prisma.session.deleteMany({ where: { userId: session.userId } });\n    }\n    throw new Error('TOKEN_REUSE_DETECTED');\n  }\n\n  // Issue new pair\n  const newRefreshToken = crypto.randomBytes(32).toString('hex');\n  const newHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');\n\n  await prisma.session.update({\n    where: { id: session.id },\n    data: {\n      refreshTokenHash: newHash,\n      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),\n    },\n  });\n\n  const newAccessToken = signJwt({ userId: session.userId }, 15 * 60); // 15 mins\n  return { accessToken: newAccessToken, refreshToken: newRefreshToken };\n}\n```\n\n## Knowledge Check\n1. **Why should access tokens have short expiration times (e.g., 15 minutes)?**  \n   *Answer*: Because stateless JWT access tokens cannot be revoked without maintaining a global distributed blacklist, short expirations limit the vulnerability window if a token is intercepted.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-02-3",
        "title": "Module 3: Authorization",
        "order": 3,
        "lessons": [
          {
            "id": "p2-l07",
            "title": "Authorization and Role-Based Access Control",
            "slug": "authorization-and-role-based-access-control",
            "duration": "55 min",
            "order": 7,
            "content": "## Introduction\n\nWhile authentication verifies *who* a user is, authorization determines *what* they are permitted to do. In multi-tenant B2B SaaS platforms like TaskForge, authorization must enforce boundaries across two orthogonal axes:\n1. **Tenant Isolation**: Ensuring User A in Organization X cannot access resources belonging to Organization Y.\n2. **Role Privileges**: Ensuring Members cannot delete workspaces, while Admins and Owners can manage billing and memberships.\n\n## Practical Implementation: TaskForge RBAC Middleware\n\n```typescript\n// File: src/middleware/rbacMiddleware.ts\nimport type { Request, Response, NextFunction } from 'express';\nimport prisma from '@/lib/prisma';\n\nexport type Role = 'OWNER' | 'ADMIN' | 'MEMBER' | 'GUEST';\n\nconst roleHierarchy: Record<Role, number> = {\n  GUEST: 1,\n  MEMBER: 2,\n  ADMIN: 3,\n  OWNER: 4,\n};\n\nexport function requireMinRole(requiredRole: Role) {\n  return async (req: Request, res: Response, next: NextFunction) => {\n    const userId = (req as any).user?.id;\n    const orgId = req.params.orgId || req.body.organizationId;\n\n    if (!userId || !orgId) {\n      return res.status(401).json({ error: 'UNAUTHORIZED' });\n    }\n\n    const membership = await prisma.organizationMember.findUnique({\n      where: { organizationId_userId: { organizationId: orgId, userId } },\n    });\n\n    if (!membership || roleHierarchy[membership.role as Role] < roleHierarchy[requiredRole]) {\n      return res.status(403).json({ error: 'FORBIDDEN_INSUFFICIENT_ROLE' });\n    }\n\n    (req as any).membership = membership;\n    next();\n  };\n}\n```\n\n## Knowledge Check\n1. **What is the difference between RBAC and ABAC?**  \n   *Answer*: Role-Based Access Control (RBAC) grants permissions based on static roles (Admin, Member). Attribute-Based Access Control (ABAC) evaluates dynamic attributes (time of day, resource owner ID, IP range, project status) during request evaluation.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l08",
            "title": "Secure Cookies, CORS and CSRF",
            "slug": "secure-cookies-cors-and-csrf",
            "duration": "55 min",
            "order": 8,
            "content": "## Introduction\n\nWeb security vulnerabilities like Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF) exploit browser cookie storage and cross-origin fetch policies. Storing authentication tokens in `localStorage` leaves them accessible to any third-party script injected via an XSS vector.\n\nThe gold standard for session token storage is an **HttpOnly, Secure, SameSite=Lax** cookie, paired with strict **CORS** whitelisting and CSRF token verification for unsafe HTTP mutations.\n\n## Cookie Flags Deep Dive\n- `HttpOnly`: Forbids JavaScript (`document.cookie`) from reading the cookie, mitigating XSS session hijacking.\n- `Secure`: Ensures the cookie is only transmitted over encrypted HTTPS connections.\n- `SameSite=Lax`: Prevents the cookie from being sent on cross-site sub-resource requests (like images or iframes), eliminating standard CSRF attack vectors.\n\n## Knowledge Check\n1. **Why is `Access-Control-Allow-Origin: *` incompatible with `credentials: 'include'`?**  \n   *Answer*: The CORS specification strictly prohibits wildcard origins when credentials (cookies, HTTP auth headers) are included, preventing malicious sites from reading authenticated API responses.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l09",
            "title": "Zod Validation and Data Sanitization",
            "slug": "zod-validation-and-data-sanitization",
            "duration": "50 min",
            "order": 9,
            "content": "## Introduction\n\nTypeScript types exist purely at compile time and disappear after compilation. An enterprise API accepting JSON payloads cannot rely on TypeScript to prevent invalid data from corrupting the database at runtime.\n\n**Zod** bridges compile-time types with runtime validation: schemas parse, validate, and sanitize incoming untrusted HTTP request bodies, producing strongly typed output objects via `z.infer`.\n\n## Practical Implementation: TaskForge Request Validation Middleware\n\n```typescript\n// File: src/middleware/validate.ts\nimport { z, ZodError } from 'zod';\nimport type { Request, Response, NextFunction } from 'express';\n\nexport function validateBody<T extends z.ZodTypeAny>(schema: T) {\n  return (req: Request, res: Response, next: NextFunction) => {\n    const result = schema.safeParse(req.body);\n    if (!result.success) {\n      return res.status(400).json({\n        error: 'VALIDATION_FAILED',\n        details: (result.error as ZodError).flatten().fieldErrors,\n      });\n    }\n    req.body = result.data; // Strips un-whitelisted extra fields automatically!\n    next();\n  };\n}\n```\n\n## Knowledge Check\n1. **How does Zod's `safeParse` differ from `parse`?**  \n   *Answer*: `parse` throws a runtime exception when validation fails, requiring a try/catch block. `safeParse` returns a discriminated union `{ success: true, data: T } | { success: false, error: ZodError }`.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-02-4",
        "title": "Module 4: API Rate Limiting",
        "order": 4,
        "lessons": [
          {
            "id": "p2-l10",
            "title": "API Rate Limiting and OWASP Security",
            "slug": "api-rate-limiting-and-owasp-security",
            "duration": "60 min",
            "order": 10,
            "content": "## Introduction\n\nPublic REST APIs face relentless automated credential stuffing, distributed denial of service (DDoS), and scraping attacks. The OWASP Top 10 API Security Risks highlight vulnerabilities like Broken Object Level Authorization (BOLA) and Unrestricted Resource Consumption.\n\nWe implement a distributed **Sliding Window Log / Counter** rate limiter in Redis that throttles abusers by IP and authenticated user token, returning standardized `429 Too Many Requests` responses with `Retry-After` headers.\n\n## Knowledge Check\n1. **What is Broken Object Level Authorization (BOLA)?**  \n   *Answer*: BOLA occurs when an API endpoint accepts an object ID (e.g., `GET /tasks/104`) without validating that the authenticated user has permission to access that specific object, allowing unauthorized data access.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l11",
            "title": "Centralized Error Handling and Logging",
            "slug": "centralized-error-handling-and-logging",
            "duration": "55 min",
            "order": 11,
            "content": "## Introduction\n\nIn production services, letting an uncaught exception crash the Node.js process degrades availability, while swallowing errors with empty catch blocks causes silent data corruption.\n\nA robust backend distinguishes between **Operational Errors** (known failure modes like invalid inputs or missing records, returning 4xx status codes) and **Programmer Errors** (unexpected runtime bugs like null dereferences, returning 500 status codes while logging stack traces to structured log aggregators).\n\n## Knowledge Check\n1. **Why should production logs be formatted in JSON?**  \n   *Answer*: Structured JSON logs allow automated log ingestion pipelines (Datadog, ElasticSearch, CloudWatch) to index, filter, and alert on specific metadata fields (e.g. `userId`, `latencyMs`) without brittle regex parsing.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l12",
            "title": "API Pagination, Filtering and Sorting",
            "slug": "api-pagination-filtering-and-sorting",
            "duration": "50 min",
            "order": 12,
            "content": "## Introduction\n\nFetching thousands of database records in a single un-paginated query causes high query latency, massive JSON serialization overhead, and client memory crashes.\n\nWhile offset pagination (`OFFSET 10000 LIMIT 20`) is common, it degrades in performance on large datasets because the database engine must scan and discard 10,000 rows. **Cursor-based Keyset Pagination** (`WHERE id > lastSeenId LIMIT 20`) leverages B-Tree indexes for constant $O(1)$ query time regardless of table depth.\n\n## Knowledge Check\n1. **Why does cursor-based pagination prevent duplicate/skipped items during real-time list insertions?**  \n   *Answer*: Keyset pagination queries items relative to a fixed unique anchor (e.g., `createdAt < timestamp`), so newly inserted items at the top of the table do not shift the relative position of the cursor.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-02-5",
        "title": "Module 5: File Uploads",
        "order": 5,
        "lessons": [
          {
            "id": "p2-l13",
            "title": "File Uploads and Storage Architecture",
            "slug": "file-uploads-and-storage-architecture",
            "duration": "55 min",
            "order": 13,
            "content": "## Introduction\n\nHandling large file attachments (like project screenshots and design assets in TaskForge) directly through your application server consumes valuable Node.js main-thread bandwidth and memory buffers.\n\nModern cloud architecture delegates uploads to object storage (like AWS S3 or Cloudflare R2) via **Presigned S3 Upload URLs**: the client requests an authorized presigned URL from the backend, uploads the file directly to S3 via HTTP PUT, and notifies the backend with file metadata upon completion.\n\n## Knowledge Check\n1. **Why is validating file extensions alone insufficient for upload security?**  \n   *Answer*: File extensions can be spoofed trivially (e.g. renaming an executable to `invoice.png`). True file validation requires inspecting the binary header **Magic Numbers** (e.g., `89 50 4E 47` for PNG).",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l14",
            "title": "Background Jobs and Asynchronous Processing",
            "slug": "background-jobs-and-asynchronous-processing",
            "duration": "60 min",
            "order": 14,
            "content": "## Introduction\n\nHTTP request handlers should resolve within 200 milliseconds. Performing heavy tasks\u2014such as sending invitation emails, generating PDF sprint summaries, or dispatching webhooks\u2014synchronously within an HTTP route degrades user experience and risks request timeouts.\n\nWe implement **BullMQ** on Redis: request handlers enqueue asynchronous job payloads and return immediate 202 Accepted responses, while background worker processes consume and execute jobs with automated retry backoffs and dead-letter queues.\n\n## Knowledge Check\n1. **What is a Dead Letter Queue (DLQ)?**  \n   *Answer*: A DLQ is an isolated holding queue where failed jobs are transferred after exhausting all configured retry attempts, allowing engineers to inspect payloads and replay them after bug fixes.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p2-l15",
            "title": "API Versioning and OpenAPI Documentation",
            "slug": "api-versioning-and-openapi-documentation",
            "duration": "50 min",
            "order": 15,
            "content": "## Introduction\n\nEvolving a public REST API without breaking mobile apps and enterprise integrations requires strict API versioning and automated documentation.\n\nWe explore **URI Path Versioning** (`/api/v1/projects` vs `/api/v2/projects`), OpenAPI 3.0 contract specification, and generating interactive Swagger docs and TypeScript client SDKs directly from Zod schemas.\n\n## Knowledge Check\n1. **What constitutes a breaking change in a REST API contract?**  \n   *Answer*: Removing an existing field, changing a field's data type, adding a mandatory required request parameter, or altering the semantics of an HTTP status code.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-02-6",
        "title": "Module 6: Backend Testing",
        "order": 6,
        "lessons": [
          {
            "id": "p2-l16",
            "title": "Backend Testing and Production Readiness",
            "slug": "backend-testing-and-production-readiness",
            "duration": "60 min",
            "order": 16,
            "content": "## Introduction\n\nThis capstone lesson of Pillar 02 covers production hardening: building automated test suites with **Supertest** and ephemeral PostgreSQL testcontainers, implementing Kubernetes graceful shutdowns (`SIGTERM`), and exposing `/healthz` liveness and readiness endpoints.\n\n## Knowledge Check\n1. **What steps must a Node.js server perform during a `SIGTERM` signal?**  \n   *Answer*: Stop accepting new incoming HTTP connections (`server.close()`), wait for in-flight requests to complete, gracefully close database connection pools and Redis sockets, and exit cleanly with code 0.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      }
    ]
  },
  {
    "id": "c-db-103",
    "title": "PILLAR 03: Database & Prisma ORM",
    "slug": "database-architecture",
    "description": "Relational data modeling, complete 13-model SaaS schema, B-Tree indexing, ACID transactions, and Redis caching.",
    "track": "DATABASE",
    "difficulty": "INTERMEDIATE",
    "duration": "40 Hours",
    "rating": 4.92,
    "modulesCount": 5,
    "lessonsCount": 14,
    "modules": [
      {
        "id": "m-pillar-03-1",
        "title": "Module 1: Database Fundamentals",
        "order": 1,
        "lessons": [
          {
            "id": "p3-l01",
            "title": "Database Fundamentals and PostgreSQL Architecture",
            "slug": "database-fundamentals-and-postgresql-architecture",
            "duration": "55 min",
            "order": 1,
            "content": "## Introduction\n\nPostgreSQL is an advanced, enterprise-grade open-source object-relational database management system (ORDBMS). For full-stack developers building production systems like TaskForge, understanding PostgreSQL is not simply about writing `SELECT` queries; it requires understanding the underlying storage and concurrency engine: how disk pages are cached in memory, how writes are guaranteed durable before hitting table files via the Write-Ahead Log (WAL), and how Multi-Version Concurrency Control (MVCC) enables concurrent reads and writes without locking.\n\n## Core Concepts & Internal Architecture\n\n```\nPostgreSQL Server Architecture:\n+-------------------------------------------------------------+\n| Client Connection (e.g., Prisma Client / Node.js pg Pool)   |\n+-------------------------------------------------------------+\n                               |\n                               v\n                     Postmaster Process\n           (Listens on port 5432, forks Backend Process per connection)\n                               |\n            +------------------+------------------+\n            |                                     |\n            v                                     v\n     Backend Process                       Shared Memory Buffer\n  (Parses SQL, plans query,           (Shared Buffers, WAL Buffers,\n   executes transaction)               Lock Manager table)\n            |                                     |\n            v                                     v\n  Write-Ahead Log (WAL)               Background Writer & Checkpointer\n (Appends sequential disk logs)       (Flushes dirty memory pages to disk)\n            |                                     |\n            v                                     v\n   Storage Subsystem                    Table Data Files (.heap pages)\n```\n\n### 1. Multi-Version Concurrency Control (MVCC)\nIn traditional databases, reads block writes and writes block reads. PostgreSQL avoids this using MVCC:\n- When a row is updated, PostgreSQL does **not** overwrite the existing row in place.\n- It inserts a new version of the row with a new transaction ID (`xmin`) and marks the old version as expired (`xmax`).\n- Readers inspect rows whose transaction visibility matches their snapshot, reading past data without waiting for active transactions to complete.\n- Dead rows (tuples) are later reclaimed by the **VACUUM** background worker.\n\n### 2. Write-Ahead Logging (WAL)\nTo guarantee durability (the 'D' in ACID) without writing random disk pages on every transaction commit, PostgreSQL writes transactions sequentially to the WAL. In the event of a sudden power loss or server crash, PostgreSQL replays the WAL during boot to restore in-memory dirty buffer pages to an exact consistent state.\n\n## Knowledge Check\n1. **Why does PostgreSQL require VACUUM operations?**  \n   *Answer*: Because MVCC creates new row versions during updates and deletes, old dead tuples remain on disk until `VACUUM` scans pages and marks dead tuple space as reusable for future inserts.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l02",
            "title": "Relational Database Design and ER Modeling",
            "slug": "relational-database-design-and-er-modeling",
            "duration": "55 min",
            "order": 2,
            "content": "## Introduction\n\nA poorly designed database schema is the most expensive technical debt in software engineering. While frontend UI and API endpoints can be refactored in hours, altering table structures with hundreds of millions of existing rows requires complex, zero-downtime data migrations.\n\nEntity-Relationship (ER) modeling translates high-level business domain requirements into mathematical relations. In our SaaS platform, **TaskForge**, we model multi-tenant organizations, workspace hierarchies, and project task dependencies.\n\n## Knowledge Check\n1. **Why are UUID surrogate keys preferred over auto-incrementing integer IDs in distributed SaaS platforms?**  \n   *Answer*: UUIDs prevent enumeration attacks (where competitors guess total users by checking `/users/105`), allow client-side key generation before database insertion, and prevent ID collisions when merging database shards.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l03",
            "title": "Normalization and Database Constraints",
            "slug": "normalization-and-database-constraints",
            "duration": "50 min",
            "order": 3,
            "content": "## Introduction\n\nDatabase Normalization is a systematic approach to decomposing tables to eliminate data redundancy and prevent insertion, update, and deletion anomalies.\n\n## Normal Forms Summary\n- **1NF**: Atomic values in every column; unique primary key.\n- **2NF**: In 1NF and all non-key attributes fully functionally dependent on the entire primary key (no partial dependencies).\n- **3NF**: In 2NF and no transitive functional dependencies (non-key attributes depend only on the primary key).\n- **BCNF**: Every determinant is a candidate key.\n\n## Database Constraints: Defense at the Storage Layer\nApplication-level validations can be bypassed by bug regressions, direct script executions, or concurrent race conditions. Database constraints enforce business rules irreversibly:\n```sql\nALTER TABLE tasks ADD CONSTRAINT chk_due_date CHECK (due_date >= created_at);\nALTER TABLE tasks ADD CONSTRAINT chk_estimate_positive CHECK (estimate_hours >= 0);\n```\n\n## Knowledge Check\n1. **What is an update anomaly caused by denormalization?**  \n   *Answer*: If customer address is duplicated across every order record, updating the customer's address requires updating thousands of rows; if one row is missed, data becomes inconsistent.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-03-2",
        "title": "Module 2: SQL SELECT, JOIN, GROUP BY",
        "order": 2,
        "lessons": [
          {
            "id": "p3-l04",
            "title": "SQL SELECT, JOIN, GROUP BY and Subqueries",
            "slug": "sql-select-join-group-by-and-subqueries",
            "duration": "60 min",
            "order": 4,
            "content": "## Introduction\n\nStructured Query Language (SQL) is a declarative language: you describe *what* data you require, and the relational query optimizer determines *how* to retrieve it.\n\nUnderstanding the internal **Logical Query Processing Order** is essential:\n1. `FROM` & `JOIN` -> 2. `WHERE` -> 3. `GROUP BY` -> 4. `HAVING` -> 5. `SELECT` -> 6. `DISTINCT` -> 7. `ORDER BY` -> 8. `LIMIT / OFFSET`\n\n## Practical Implementation: TaskForge Sprint Velocity Aggregation Query\n\n```sql\n-- Calculates task completion metrics per developer using Common Table Expressions (CTE)\nWITH DeveloperStats AS (\n  SELECT \n    u.id AS user_id,\n    u.name AS developer_name,\n    COUNT(t.id) AS total_assigned_tasks,\n    COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) AS completed_tasks,\n    COALESCE(SUM(t.estimate_hours), 0) AS total_estimated_hours\n  FROM users u\n  LEFT JOIN task_assignees ta ON ta.user_id = u.id\n  LEFT JOIN tasks t ON t.id = ta.task_id AND t.project_id = 'proj-uuid-101'\n  GROUP BY u.id, u.name\n)\nSELECT \n  developer_name,\n  total_assigned_tasks,\n  completed_tasks,\n  total_estimated_hours,\n  ROUND((completed_tasks::numeric / NULLIF(total_assigned_tasks, 0)) * 100, 2) AS completion_percentage\nFROM DeveloperStats\nORDER BY completion_percentage DESC;\n```\n\n## Knowledge Check\n1. **Why can't you use column aliases declared in SELECT inside the WHERE clause?**  \n   *Answer*: Because the `WHERE` filter is evaluated in Phase 2, before the `SELECT` projection in Phase 5 allocates column aliases.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l05",
            "title": "Primary Keys, Foreign Keys and Relationships",
            "slug": "primary-keys-foreign-keys-and-relationships",
            "duration": "50 min",
            "order": 5,
            "content": "## Introduction\n\nPrimary and foreign keys establish the relational graph connecting independent entity records. When a referenced parent row is deleted, foreign key referential integrity rules dictate how child records behave:\n- `ON DELETE CASCADE`: Automatically deletes all associated child records (e.g., deleting a Project deletes its Tasks).\n- `ON DELETE RESTRICT`: Forbids deleting the parent if child records exist (e.g., cannot delete an Organization if Workspaces exist).\n- `ON DELETE SET NULL`: Sets child foreign key columns to NULL (e.g., unassigning tasks when a user account is deleted).\n\n## Knowledge Check\n1. **Why should foreign key columns always have an explicit B-Tree index created in PostgreSQL?**  \n   *Answer*: PostgreSQL automatically indexes primary keys, but does NOT automatically index foreign keys. Without an index, performing `DELETE` or `UPDATE` on the parent table requires a full sequential scan of the child table to verify referential integrity.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l06",
            "title": "One-to-One, One-to-Many and Many-to-Many Relations",
            "slug": "one-to-one-one-to-many-and-many-to-many-relations",
            "duration": "55 min",
            "order": 6,
            "content": "## Introduction\n\nRelational schemas capture three primary cardinalities:\n1. **One-to-One (1:1)**: User profile settings, billing configurations. Enforced via a `UNIQUE` constraint on the foreign key column.\n2. **One-to-Many (1:N)**: A Project has many Tasks; an Organization has many Workspaces.\n3. **Many-to-Many (M:N)**: Tasks have many Assignees; Users belong to many Organizations.\n\nIn enterprise data modeling, pure join tables are rare; join tables typically carry metadata payload columns (such as `role`, `joined_at`, and `permissions`).\n\n## Knowledge Check\n1. **How do you model self-referential relationships (like subtasks or hierarchical organization charts)?**  \n   *Answer*: By placing a foreign key on the table that references the primary key of the same table (e.g. `parent_task_id REFERENCES tasks(id)`).",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-03-3",
        "title": "Module 3: ACID Transactions",
        "order": 3,
        "lessons": [
          {
            "id": "p3-l07",
            "title": "ACID Transactions and Isolation Levels",
            "slug": "acid-transactions-and-isolation-levels",
            "duration": "60 min",
            "order": 7,
            "content": "## Introduction\n\nIn multi-user enterprise systems, concurrent data modifications risk race conditions, dirty reads, and lost updates. The ACID guarantees ensure reliable transaction processing:\n- **Atomicity**: All statements in a transaction succeed, or the entire transaction is rolled back.\n- **Consistency**: The database transitions from one valid state to another, preserving all constraints.\n- **Isolation**: Concurrent transactions execute without interfering with one another.\n- **Durability**: Committed data survives system crashes via write-ahead logging.\n\n## ANSI SQL Isolation Levels in PostgreSQL\n1. **Read Committed** (Default): Statements only see data committed before the query began. Prevents Dirty Reads.\n2. **Repeatable Read**: Transactions only see data committed before the transaction began. Prevents Non-Repeatable Reads.\n3. **Serializable**: Strictest isolation level. Simulates serial sequential execution, throwing retry errors if serialization anomalies occur.\n\n## Knowledge Check\n1. **What is a Deadlock and how does PostgreSQL resolve it?**  \n   *Answer*: A deadlock occurs when Transaction A locks Row 1 and waits for Row 2, while Transaction B locks Row 2 and waits for Row 1. PostgreSQL's deadlock detector identifies cyclic lock waits, aborts one of the transactions with a deadlock error, and releases its locks.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l08",
            "title": "Indexing, B-Tree and Query Optimization",
            "slug": "indexing-b-tree-and-query-optimization",
            "duration": "60 min",
            "order": 8,
            "content": "## Introduction\n\nIndexes are specialized, auxiliary data structures designed to accelerate data retrieval. Without indexes, every query forces the database to perform a Sequential Scan (Seq Scan), reading every block from disk into memory.\n\nPostgreSQL defaults to **B-Tree (Balanced Tree)** indexes, which maintain sorted keys in a balanced hierarchy guaranteeing logarithmic search time:\n$$O(\\log N)$$\n\n## Composite Indexes and the Leftmost Prefix Rule\nWhen creating a composite index `CREATE INDEX idx_tasks_project_status ON tasks(project_id, status)`:\n- Queries filtering on `project_id` OR `(project_id AND status)` can leverage the index.\n- Queries filtering *only* on `status` CANNOT use the B-Tree index effectively because the leading column is omitted.\n\n## Partial Indexes\nIndex only the subset of rows frequently queried:\n```sql\n-- Indexes only active tasks; ignores millions of archived tasks, saving 80% index RAM!\nCREATE INDEX idx_active_tasks ON tasks(project_id) WHERE is_archived = false;\n```\n\n## Knowledge Check\n1. **Why can having too many indexes degrade database performance?**  \n   *Answer*: Every `INSERT`, `UPDATE`, and `DELETE` must synchronously update all corresponding indexes on the table, increasing write latency and consuming memory.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l09",
            "title": "EXPLAIN and EXPLAIN ANALYZE",
            "slug": "explain-and-explain-analyze",
            "duration": "55 min",
            "order": 9,
            "content": "## Introduction\n\nThe PostgreSQL Query Optimizer evaluates multiple candidate execution plans and selects the plan with the lowest estimated disk I/O and CPU cost.\n\nUsing `EXPLAIN (ANALYZE, BUFFERS)` reveals the exact execution tree chosen by the planner, comparing estimated costs against actual runtime milliseconds and shared buffer cache hits.\n\n## Node Types Breakdown\n- **Seq Scan**: Scans the entire table heap. Acceptable for small tables; catastrophic for millions of rows.\n- **Index Scan**: Traverses the B-Tree index to locate row pointers, then reads table heap pages to fetch columns.\n- **Index Only Scan**: All required columns exist directly inside the index leaf nodes (covering index). Completely avoids reading the table heap!\n- **Bitmap Index Scan**: Collects matching row pointers from the index into a memory bitmap, sorting disk block reads sequentially before reading the heap.\n\n## Knowledge Check\n1. **What is the critical difference between `EXPLAIN` and `EXPLAIN ANALYZE`?**  \n   *Answer*: `EXPLAIN` only shows the query planner's *estimate* without executing the query. `EXPLAIN ANALYZE` actually *executes* the query, reporting real wall-clock execution time and buffer stats (Warning: running `EXPLAIN ANALYZE` on a `DELETE` statement will actually delete rows!).",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-03-4",
        "title": "Module 4: Prisma ORM",
        "order": 4,
        "lessons": [
          {
            "id": "p3-l10",
            "title": "Prisma ORM and Schema Architecture",
            "slug": "prisma-orm-and-schema-architecture",
            "duration": "65 min",
            "order": 10,
            "content": "## Introduction\n\nObject-Relational Mapping (ORM) bridges TypeScript domain models with relational database engines. Prisma ORM provides end-to-end type safety, auto-generated TypeScript clients, declarative schema definitions, and migration tooling.\n\nIn this central lesson, we provide the **complete 13-model practical SaaS application schema** for **TaskForge**. Every model and relationship serves a concrete business function in enterprise workspace management.\n\n## Complete TaskForge Prisma Schema (13 Models)\n\n```prisma\n// File: prisma/schema.prisma\ndatasource db {\n  provider = \"postgresql\"\n  url      = env(\"DATABASE_URL\")\n}\n\ngenerator client {\n  provider = \"prisma-client-js\"\n}\n\n// -------------------------------------------------------------\n// 1. Identity & Multi-Tenant Organization Models\n// -------------------------------------------------------------\n\nenum OrgRole {\n  OWNER\n  ADMIN\n  MEMBER\n  GUEST\n}\n\nenum TaskPriority {\n  LOW\n  MEDIUM\n  HIGH\n  URGENT\n}\n\nenum TaskStatus {\n  BACKLOG\n  TODO\n  IN_PROGRESS\n  IN_REVIEW\n  DONE\n}\n\nenum ProjectStatus {\n  PLANNING\n  ACTIVE\n  COMPLETED\n  ARCHIVED\n}\n\n// Model 1: User Account\nmodel User {\n  id              String               @id @default(uuid())\n  email           String               @unique\n  passwordHash    String\n  name            String\n  avatarUrl       String?\n  isEmailVerified Boolean              @default(false)\n  createdAt       DateTime             @default(now())\n  updatedAt       DateTime             @updatedAt\n\n  sessions        Session[]\n  memberships     OrganizationMember[]\n  createdProjects Project[]            @relation(\"ProjectCreator\")\n  createdTasks    Task[]               @relation(\"TaskCreator\")\n  taskAssignees   TaskAssignee[]\n  comments        TaskComment[]\n  attachments     TaskAttachment[]\n  auditLogs       AuditLog[]           @relation(\"AuditActor\")\n\n  @@index([email])\n}\n\n// Model 2: Session (Refresh Token Rotation)\nmodel Session {\n  id               String   @id @default(uuid())\n  userId           String\n  refreshTokenHash String   @unique\n  userAgent        String?\n  ipAddress        String?\n  expiresAt        DateTime\n  createdAt        DateTime @default(now())\n\n  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([userId])\n}\n\n// Model 3: Organization (Enterprise Tenant)\nmodel Organization {\n  id           String               @id @default(uuid())\n  name         String\n  slug         String               @unique\n  logoUrl      String?\n  plan         String               @default(\"FREE\")\n  billingEmail String?\n  createdAt    DateTime             @default(now())\n  updatedAt    DateTime             @updatedAt\n\n  members      OrganizationMember[]\n  workspaces   Workspace[]\n  auditLogs    AuditLog[]\n  webhooks     Webhook[]\n\n  @@index([slug])\n}\n\n// Model 4: OrganizationMember (Role-Based Membership Join Table)\nmodel OrganizationMember {\n  id             String       @id @default(uuid())\n  organizationId String\n  userId         String\n  role           OrgRole      @default(MEMBER)\n  joinedAt       DateTime     @default(now())\n\n  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)\n  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([organizationId, userId])\n  @@index([userId])\n}\n\n// Model 5: Workspace (Scoped Project Container)\nmodel Workspace {\n  id             String       @id @default(uuid())\n  organizationId String\n  name           String\n  slug           String\n  description    String?\n  isArchived     Boolean      @default(false)\n  createdAt      DateTime     @default(now())\n  updatedAt      DateTime     @updatedAt\n\n  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)\n  projects       Project[]\n  tags           Tag[]\n\n  @@unique([organizationId, slug])\n}\n\n// Model 6: Project (Sprint / Kanban Board)\nmodel Project {\n  id          String        @id @default(uuid())\n  workspaceId String\n  name        String\n  slug        String\n  description String?\n  status      ProjectStatus @default(ACTIVE)\n  createdById String\n  createdAt   DateTime      @default(now())\n  updatedAt   DateTime      @updatedAt\n\n  workspace   Workspace     @relation(fields: [workspaceId], references: [id], onDelete: Cascade)\n  creator     User          @relation(\"ProjectCreator\", fields: [createdById], references: [id])\n  tasks       Task[]\n\n  @@unique([workspaceId, slug])\n  @@index([workspaceId, status])\n}\n\n// Model 7: Task (Core Work Item)\nmodel Task {\n  id            String           @id @default(uuid())\n  projectId     String\n  title         String\n  description   String?\n  status        TaskStatus       @default(TODO)\n  priority      TaskPriority     @default(MEDIUM)\n  orderIndex    Float            @default(0) // Float allows fast fractional re-ordering!\n  dueDate       DateTime?\n  estimateHours Float?\n  createdById   String\n  createdAt     DateTime         @default(now())\n  updatedAt     DateTime         @updatedAt\n\n  project       Project          @relation(fields: [projectId], references: [id], onDelete: Cascade)\n  creator       User             @relation(\"TaskCreator\", fields: [createdById], references: [id])\n  assignees     TaskAssignee[]\n  comments      TaskComment[]\n  attachments   TaskAttachment[]\n\n  @@index([projectId, status, orderIndex])\n}\n\n// Model 8: TaskAssignee (Many-to-Many Join Table with Assignment Timestamp)\nmodel TaskAssignee {\n  id         String   @id @default(uuid())\n  taskId     String\n  userId     String\n  assignedAt DateTime @default(now())\n\n  task       Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)\n  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([taskId, userId])\n  @@index([userId])\n}\n\n// Model 9: TaskComment (Threaded Discussion)\nmodel TaskComment {\n  id        String   @id @default(uuid())\n  taskId    String\n  authorId  String\n  content   String\n  isEdited  Boolean  @default(false)\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  task      Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)\n  author    User     @relation(fields: [authorId], references: [id])\n\n  @@index([taskId, createdAt])\n}\n\n// Model 10: TaskAttachment (S3 File Metadata)\nmodel TaskAttachment {\n  id            String   @id @default(uuid())\n  taskId        String\n  uploaderId    String\n  fileName      String\n  fileUrl       String\n  fileSizeBytes Int\n  mimeType      String\n  createdAt     DateTime @default(now())\n\n  task          Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)\n  uploader      User     @relation(fields: [uploaderId], references: [id])\n\n  @@index([taskId])\n}\n\n// Model 11: Tag (Workspace Categorization)\nmodel Tag {\n  id          String    @id @default(uuid())\n  workspaceId String\n  name        String\n  colorHex    String\n  createdAt   DateTime  @default(now())\n\n  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)\n\n  @@unique([workspaceId, name])\n}\n\n// Model 12: AuditLog (Immutable Compliance Trail)\nmodel AuditLog {\n  id             String       @id @default(uuid())\n  organizationId String\n  actorId        String?\n  action         String       // e.g., 'task.created', 'member.removed'\n  entityType     String\n  entityId       String\n  metadataJson   String?\n  ipAddress      String?\n  createdAt      DateTime     @default(now())\n\n  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)\n  actor          User?        @relation(\"AuditActor\", fields: [actorId], references: [id], onDelete: SetNull)\n\n  @@index([organizationId, createdAt])\n}\n\n// Model 13: Webhook (Outbound Integration Endpoints)\nmodel Webhook {\n  id             String       @id @default(uuid())\n  organizationId String\n  name           String\n  targetUrl      String\n  secretKey      String\n  eventsJson     String       // JSON array of subscribed event topics\n  isActive       Boolean      @default(true)\n  createdAt      DateTime     @default(now())\n  updatedAt      DateTime     @updatedAt\n\n  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)\n\n  @@index([organizationId, isActive])\n}\n```\n\n## Relationship Rationale & Query Usage\n\n1. **User <-> Session (1:N)**: A user can maintain active sessions across multiple devices (mobile, laptop). Queries lookup by `refreshTokenHash` during rotation.\n2. **Organization <-> OrganizationMember <-> User (M:N with Payload)**: Multi-tenancy foundation. A user can be an Admin in Org A and a Member in Org B without credential duplication.\n3. **Project <-> Task (1:N with Compound Index)**: Queries frequently filter tasks by `[projectId, status, orderIndex]` to render Kanban columns.\n4. **Fractional Indexing on `orderIndex`**: By making `orderIndex` a `Float`, dragging a task between item 1 (`order: 1.0`) and item 2 (`order: 2.0`) simply assigns `order: 1.5`, avoiding updating 1,000 other rows in the column!\n\n## Knowledge Check\n1. **Why does Task have `orderIndex Float` instead of integer rank?**  \n   *Answer*: Reordering with integers requires shifting all subsequent rows with an expensive $O(N)$ update query. Floating-point fractional ordering allows inserting an item between two items in $O(1)$ time by assigning the midpoint value.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l11",
            "title": "Prisma Relations and Query Operations",
            "slug": "prisma-relations-and-query-operations",
            "duration": "55 min",
            "order": 11,
            "content": "## Introduction\n\nPrisma provides an intuitive TypeScript API for querying related records. However, careless use of deep `include` statements causes severe **N+1 query cascades** and transfers megabytes of unnecessary column data over the network.\n\nWe examine nested transactions, relation filtering, and optimizing payloads using targeted `select` projections.\n\n## Practical Implementation: TaskForge Optimized Query\n\n```typescript\n// Optimized fetch: Only retrieves required columns and avoid over-fetching\nconst project = await prisma.project.findUnique({\n  where: { id: projectId },\n  select: {\n    id: true,\n    name: true,\n    tasks: {\n      where: { status: { not: 'ARCHIVED' } },\n      select: {\n        id: true,\n        title: true,\n        priority: true,\n        status: true,\n        assignees: { select: { user: { select: { name: true, avatarUrl: true } } } },\n      },\n    },\n  },\n});\n```\n\n## Knowledge Check\n1. **How do nested writes in Prisma guarantee atomicity?**  \n   *Answer*: When creating a parent with nested child records (e.g. creating a Project with initial Tasks), Prisma wraps the entire operation in an automated SQL transaction (`BEGIN ... COMMIT`), rolling back if any child insert fails.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l12",
            "title": "Prisma Migrations and Database Seeding",
            "slug": "prisma-migrations-and-database-seeding",
            "duration": "50 min",
            "order": 12,
            "content": "## Introduction\n\nDatabase schema changes in production must be repeatable, automated, and trackable in version control.\n\n`prisma migrate dev` detects schema changes and generates incremental, human-readable SQL migration files while running validations against an ephemeral **Shadow Database**. In production CI/CD pipelines, `prisma migrate deploy` executes pending migrations safely without schema drift.\n\n## Knowledge Check\n1. **What is the shadow database in Prisma Migrate?**  \n   *Answer*: It is a temporary secondary database created automatically by Prisma to replay the full migration history from scratch, verifying that new migrations do not break previous steps.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-03-5",
        "title": "Module 5: Redis Caching",
        "order": 5,
        "lessons": [
          {
            "id": "p3-l13",
            "title": "Redis Caching and Cache Invalidation",
            "slug": "redis-caching-and-cache-invalidation",
            "duration": "55 min",
            "order": 13,
            "content": "## Introduction\n\nEven with B-Tree indexes, relational database throughput is limited by disk I/O and connection pool size. **Redis** is an ultra-fast, in-memory data store with sub-millisecond response times.\n\nWe implement the **Cache-Aside (Lazy Loading)** pattern in TaskForge: API handlers check Redis for cached project dashboards; on cache misses, data is read from PostgreSQL, stored in Redis with a TTL, and returned.\n\n## Knowledge Check\n1. **What is a Cache Stampede and how do you prevent it?**  \n   *Answer*: A cache stampede occurs when a popular cache key expires and thousands of concurrent requests simultaneously query the primary database. It is prevented using distributed mutex locks or probabilistic early expiration.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p3-l14",
            "title": "Database Security, Backups and Production Management",
            "slug": "database-security-backups-and-production-management",
            "duration": "60 min",
            "order": 14,
            "content": "## Introduction\n\nThis capstone lesson of Pillar 03 covers production database operations: scaling connection pools using **PgBouncer**, enforcing SSL in-transit encryption, automating S3 snapshot backups, and configuring Point-in-Time Recovery (PITR) via continuous WAL archiving.\n\n## Knowledge Check\n1. **Why is an external connection pooler like PgBouncer required for serverless deployments (AWS Lambda, Vercel)?**  \n   *Answer*: Serverless functions scale up to hundreds of concurrent instances, each opening independent database connections that quickly exceed PostgreSQL's `max_connections` limit. PgBouncer multiplexes hundreds of serverless clients onto a small pool of persistent database connections.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      }
    ]
  },
  {
    "id": "c-dev-104",
    "title": "PILLAR 04: DevOps & Cloud Edge",
    "slug": "devops-and-cloud",
    "description": "Linux systems, multi-stage Docker builds, Docker Compose, GitHub Actions CI/CD pipelines, and cloud edge deployment.",
    "track": "DEVOPS",
    "difficulty": "ADVANCED",
    "duration": "40 Hours",
    "rating": 4.96,
    "modulesCount": 4,
    "lessonsCount": 12,
    "modules": [
      {
        "id": "m-pillar-04-1",
        "title": "Module 1: Linux Filesystem, Permissions",
        "order": 1,
        "lessons": [
          {
            "id": "p4-l01",
            "title": "Linux Filesystem, Permissions and Shell",
            "slug": "linux-filesystem-permissions-and-shell",
            "duration": "50 min",
            "order": 1,
            "content": "## Introduction\n\nLinux is the foundational operating system powering over 90% of global public cloud servers and container runtimes. Every Docker container running Next.js or Node.js executes atop Linux kernel primitives.\n\nUnderstanding the Filesystem Hierarchy Standard (FHS), POSIX permissions (Read, Write, Execute for User, Group, and Others), process signals (`SIGTERM`, `SIGKILL`), and systemd unit configuration is essential for cloud engineering.\n\n## Knowledge Check\n1. **What does `chmod 755 server.sh` mean in octal notation?**  \n   *Answer*: User receives Read(4)+Write(2)+Execute(1)=7; Group receives Read(4)+Execute(1)=5; Others receive Read(4)+Execute(1)=5.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l02",
            "title": "Git Workflows and GitHub Collaboration",
            "slug": "git-workflows-and-github-collaboration",
            "duration": "50 min",
            "order": 2,
            "content": "## Introduction\n\nGit is a content-addressable directed acyclic graph (DAG) storage engine. In high-velocity engineering organizations, Trunk-Based Development paired with short-lived feature branches and semantic pull request reviews accelerates deployment cadence while minimizing merge conflicts.\n\n## Knowledge Check\n1. **How does `git rebase` differ from `git merge`?**  \n   *Answer*: `git merge` creates a new merge commit combining two branches while preserving their separate histories. `git rebase` rewrites commit history by replaying your feature branch commits sequentially on top of the target branch, producing a linear commit history.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l03",
            "title": "Docker Architecture, Images and Containers",
            "slug": "docker-architecture-images-and-containers",
            "duration": "55 min",
            "order": 3,
            "content": "## Introduction\n\nContainers are NOT lightweight virtual machines: they have no hypervisor and share the host Linux kernel. A Docker container is simply an isolated Linux process restricted by two kernel primitives:\n1. **Namespaces**: Isolates what a process can *see* (PID, Network, Mount points, IPC, User).\n2. **Control Groups (cgroups)**: Restricts what resources a process can *use* (CPU shares, RAM limits, Block I/O).\n\n## Knowledge Check\n1. **What is an immutable image layer in Docker?**  \n   *Answer*: Each Dockerfile instruction produces a read-only filesystem layer. When a container starts, Docker overlays a thin, writable container layer on top using OverlayFS.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-04-2",
        "title": "Module 2: Dockerfiles",
        "order": 2,
        "lessons": [
          {
            "id": "p4-l04",
            "title": "Dockerfiles and Multi-Stage Builds",
            "slug": "dockerfiles-and-multi-stage-builds",
            "duration": "60 min",
            "order": 4,
            "content": "## Introduction\n\nA naive Docker image that includes compilers, source code, devDependencies, and package caches can exceed 1.5GB, slowing down deployments and increasing attack surface.\n\n**Multi-Stage Builds** separate the build environment (compilation, TypeScript type checking, asset bundling) from the lean production runtime, reducing the final container image to under 120MB.\n\n## Practical Implementation: Production Next.js & Node.js Multi-Stage Dockerfile\n\n```dockerfile\n# File: Dockerfile\n# Stage 1: Base dependencies\nFROM node:20-alpine AS base\nWORKDIR /app\nRUN apk add --no-cache libc6-compat\n\n# Stage 2: Install dependencies\nFROM base AS deps\nCOPY package.json package-lock.json ./\nRUN npm ci\n\n# Stage 3: Build application\nFROM base AS builder\nCOPY --from=deps /app/node_modules ./node_modules\nCOPY . .\nENV NEXT_TELEMETRY_DISABLED=1\nRUN npm run build\n\n# Stage 4: Production Runner (Least Privilege)\nFROM node:20-alpine AS runner\nWORKDIR /app\nENV NODE_ENV=production\nENV PORT=3000\n\n# Create non-root user for security\nRUN addgroup --system --gid 1001 nodejs &&     adduser --system --uid 1001 nextjs\n\nCOPY --from=builder /app/public ./public\nCOPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./\nCOPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static\n\nUSER nextjs\nEXPOSE 3000\nCMD [\"node\", \"server.js\"]\n```\n\n## Knowledge Check\n1. **Why must containerized applications run as a non-root user (`USER nextjs`)?**  \n   *Answer*: Running as root inside a container significantly escalates security risks if a container escape vulnerability is discovered, giving attackers root access to the host kernel.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l05",
            "title": "Docker Compose, Networks and Volumes",
            "slug": "docker-compose-networks-and-volumes",
            "duration": "55 min",
            "order": 5,
            "content": "## Introduction\n\nLocal development for modern applications requires coordinating multiple distinct services: Next.js frontend, Express backend, PostgreSQL database, and Redis cache.\n\nDocker Compose orchestrates multi-container environments declaratively via YAML: configuring shared internal DNS bridge networks, named volumes for database persistence, and automated health checks.\n\n## Practical Implementation: TaskForge Full-Stack docker-compose.yml\n\n```yaml\n# File: docker-compose.yml\nversion: '3.8'\n\nservices:\n  postgres:\n    image: postgres:16-alpine\n    container_name: taskforge-db\n    environment:\n      POSTGRES_USER: taskforge_user\n      POSTGRES_PASSWORD: taskforge_password\n      POSTGRES_DB: taskforge_db\n    ports:\n      - \"5432:5432\"\n    volumes:\n      - postgres_data:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U taskforge_user -d taskforge_db\"]\n      interval: 5s\n      timeout: 5s\n      retries: 5\n\n  redis:\n    image: redis:7-alpine\n    container_name: taskforge-redis\n    ports:\n      - \"6379:6379\"\n    volumes:\n      - redis_data:/data\n\n  app:\n    build:\n      context: .\n      dockerfile: Dockerfile\n    container_name: taskforge-app\n    ports:\n      - \"3000:3000\"\n    environment:\n      DATABASE_URL: \"postgresql://taskforge_user:taskforge_password@postgres:5432/taskforge_db\"\n      REDIS_URL: \"redis://redis:6379\"\n    depends_on:\n      postgres:\n        condition: service_healthy\n\nvolumes:\n  postgres_data:\n  redis_data:\n```\n\n## Knowledge Check\n1. **How do containers communicate with each other in Docker Compose?**  \n   *Answer*: Docker Compose creates a private user-defined bridge network where containers resolve each other using their service names (e.g. `postgres:5432`) as automated DNS hostnames.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l06",
            "title": "Environment Variables and Secrets Management",
            "slug": "environment-variables-and-secrets-management",
            "duration": "50 min",
            "order": 6,
            "content": "## Introduction\n\nHardcoding database credentials, JWT private keys, or API tokens directly in source control is the root cause of countless security breaches. The **Twelve-Factor App** methodology mandates complete strict separation of configuration from code.\n\nWe explore managing `.env.example` templates, runtime environment validation via Zod, and securing enterprise production secrets via cloud secret managers.\n\n## Knowledge Check\n1. **What is the security boundary of `NEXT_PUBLIC_` in Next.js?**  \n   *Answer*: Variables prefixed with `NEXT_PUBLIC_` are inlined directly into client JavaScript bundles during build time and are visible to anyone inspecting the browser source. Secrets must never use this prefix.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-04-3",
        "title": "Module 3: GitHub Actions",
        "order": 3,
        "lessons": [
          {
            "id": "p4-l07",
            "title": "GitHub Actions and Workflow Architecture",
            "slug": "github-actions-and-workflow-architecture",
            "duration": "55 min",
            "order": 7,
            "content": "## Introduction\n\nContinuous Integration and Continuous Delivery (CI/CD) automates software verification. GitHub Actions integrates directly with repository lifecycles (pull requests, merges to main, release tags).\n\nWe explore workflow YAML syntax, dependency caching strategies, and concurrency cancellation to optimize CI pipeline runtime and cost.\n\n## Knowledge Check\n1. **Why should `actions/cache` be used for `node_modules` in CI pipelines?**  \n   *Answer*: It prevents downloading and re-installing hundreds of megabytes of npm packages on every pull request commit, reducing CI run times from minutes to seconds.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l08",
            "title": "CI/CD Pipelines and Deployment Automation",
            "slug": "cicd-pipelines-and-deployment-automation",
            "duration": "60 min",
            "order": 8,
            "content": "## Introduction\n\nA production-grade CI/CD pipeline acts as an automated quality gate: code cannot merge to main unless linting passes, TypeScript compiles cleanly with zero errors, unit tests succeed, and Docker images build without warnings.\n\n## Practical Implementation: TaskForge Production CI Workflow\n\n```yaml\n# File: .github/workflows/ci.yml\nname: TaskForge CI Pipeline\n\non:\n  push:\n    branches: [main]\n  pull_request:\n    branches: [main]\n\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Checkout Source Code\n        uses: actions/checkout@v4\n\n      - name: Setup Node.js Runtime\n        uses: actions/setup-node@v4\n        with:\n          node-version: 20\n          cache: 'npm'\n\n      - name: Install Dependencies\n        run: npm ci\n\n      - name: TypeScript Compile & Type Check\n        run: npx tsc --noEmit\n\n      - name: Automated Unit Tests\n        run: npm run test:run\n\n      - name: Build Production Next.js Bundle\n        run: npm run build\n```\n\n## Knowledge Check\n1. **What is Blue-Green Deployment?**  \n   *Answer*: A zero-downtime deployment strategy where two identical production environments (Blue and Green) exist. New versions are deployed to the idle environment (Green), tested, and the router/load balancer instantly switches live traffic over with zero downtime.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l09",
            "title": "Vitest and Automated Testing",
            "slug": "vitest-and-automated-testing",
            "duration": "55 min",
            "order": 9,
            "content": "## Introduction\n\nVitest is a blazing-fast, modern unit test framework built on Vite. It supports TypeScript, ESM modules, and JSX out of the box with instant watch modes and parallel worker execution.\n\nWe write automated unit tests for TaskForge domain services and component tests using React Testing Library.\n\n## Knowledge Check\n1. **Why is Vitest significantly faster than traditional Jest in TypeScript projects?**  \n   *Answer*: Vitest shares configuration with Vite, uses fast native esbuild compilation instead of heavy Babel transforms, and executes test files across multi-threaded worker pools.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      },
      {
        "id": "m-pillar-04-4",
        "title": "Module 4: Production Build",
        "order": 4,
        "lessons": [
          {
            "id": "p4-l10",
            "title": "Production Build and Application Optimization",
            "slug": "production-build-and-application-optimization",
            "duration": "50 min",
            "order": 10,
            "content": "## Introduction\n\nOptimizing production builds ensures minimal container image sizes and fast server boot times.\n\nEnabling `output: 'standalone'` in Next.js automatically creates a minimal folder containing only the precise production dependencies required to run the server, discarding unused devDependencies and reducing container size by over 80%.\n\n## Knowledge Check\n1. **What does Tree-Shaking mean in web bundlers?**  \n   *Answer*: It is a dead-code elimination technique that inspects static ES Module `import`/`export` statements and discards functions that are never called in the application from the compiled production bundle.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l11",
            "title": "AWS, Vercel and Cloud Deployment",
            "slug": "aws-vercel-and-cloud-deployment",
            "duration": "60 min",
            "order": 11,
            "content": "## Introduction\n\nChoosing between Serverless Edge deployment (e.g. Vercel) and Containerized Infrastructure (e.g. AWS ECS Fargate) depends on workload characteristics:\n- **Serverless (Vercel)**: Global CDN edge distribution, automated scaling, zero server maintenance. Ideal for frontend and SSR.\n- **Containers (AWS ECS / EKS)**: Dedicated long-running processes, predictable memory pricing, persistent background workers, and private VPC database networking.\n\n## Knowledge Check\n1. **What is an AWS VPC Security Group and how does it protect database instances?**  \n   *Answer*: A Security Group is a virtual firewall controlling inbound and outbound traffic. In production, RDS PostgreSQL security groups only allow inbound TCP port 5432 connections originating from specific ECS container security groups, completely blocking public internet access.",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          },
          {
            "id": "p4-l12",
            "title": "DNS, Custom Domains, SSL and Monitoring",
            "slug": "dns-custom-domains-ssl-and-monitoring",
            "duration": "55 min",
            "order": 12,
            "content": "## Introduction\n\nThis grand finale lesson of the 4-Pillar Curriculum covers launching software into the wild: configuring custom domain DNS records, automated SSL/TLS certificate rotation via ACME / Let's Encrypt, configuring Sentry for real-time frontend and backend error alerting, and monitoring server health telemetry.\n\nCongratulations on completing the **Coding Learning Point Full-Stack & Systems Engineering Curriculum**! You possess the theoretical depth, architectural clarity, and hands-on implementation skills to build production-grade web systems.\n\n## Knowledge Check\n1. **What is the difference between an A Record and a CNAME Record in DNS?**  \n   *Answer*: An A Record maps a domain name directly to a static IPv4 address (e.g. `192.0.2.1`). A CNAME (Canonical Name) Record aliases one domain name to another domain name (e.g. `www.taskforge.com` -> `taskforge.vercel.app`).",
            "starterCode": "// TaskForge production snippet\\nconsole.log('Ready to code');"
          }
        ]
      }
    ]
  }
];

export const PROJECTS: Project[] = [
  {
    id: "p-1",
    title: "Personal Developer Portfolio Website",
    slug: "developer-portfolio",
    description: "Build an ultra-fast, responsive developer portfolio with dark mode, project showcase, and dynamic contact form.",
    difficulty: "BEGINNER",
    track: "FRONTEND",
    techStack: ["HTML5", "Tailwind CSS", "JavaScript ES6", "Vercel"],
    tasks: [
      "Create semantic layout with Header, Hero, About, Projects Grid, and Footer",
      "Implement mobile drawer navigation and smooth scroll behavior",
      "Build dynamic project modal previews with live demo links",
      "Configure light/dark theme toggle persisted in localStorage",
      "Deploy live site to Vercel with custom domain configuration"
    ],
    starterRepo: "https://github.com/codinglearningpoint/portfolio-starter"
  },
  {
    id: "p-2",
    title: "SaaS Landing Page with Interactive Pricing",
    slug: "saas-landing-page",
    description: "Design a high-converting landing page with animated feature cards, testimonial carousel, and monthly/annual pricing toggle.",
    difficulty: "BEGINNER",
    track: "FRONTEND",
    techStack: ["Next.js", "Tailwind CSS", "Lucide Icons"],
    tasks: [
      "Build hero section with dynamic gradient text and CTA buttons",
      "Create responsive 3-tier pricing cards with discount calculation switch",
      "Add interactive FAQ accordion with accessible keyboard navigation",
      "Implement lead capture newsletter form with client validation"
    ]
  },
  {
    id: "p-3",
    title: "Interactive Productivity & To-Do Kanban",
    slug: "todo-kanban-board",
    description: "A drag-and-drop task management tool with categories, priority tags, and persistence.",
    difficulty: "BEGINNER",
    track: "FRONTEND",
    techStack: ["React 18", "TypeScript", "Tailwind CSS"],
    tasks: [
      "Set up state management for columns (Todo, In-Progress, Done)",
      "Implement HTML5 Drag-and-Drop API or touch handlers",
      "Add priority tags (Low, Medium, High) with color coding",
      "Sync task states in LocalStorage with backup export/import"
    ]
  },
  {
    id: "p-4",
    title: "Real-Time Weather & Air Quality Dashboard",
    slug: "weather-rest-dashboard",
    description: "Fetch live global forecasts, 5-day weather trends, and air quality indices using OpenWeather REST API.",
    difficulty: "INTERMEDIATE",
    track: "FRONTEND",
    techStack: ["React", "REST API", "Chart.js", "Tailwind CSS"],
    tasks: [
      "Connect OpenWeatherMap / Open-Meteo REST API endpoints",
      "Add geolocation detection and city autocomplete search",
      "Render hourly temperature charts using Canvas/SVG graphs",
      "Implement error boundary and offline cache fallback"
    ]
  },
  {
    id: "p-5",
    title: "Full-Stack Authentication & RBAC Engine",
    slug: "fullstack-auth-engine",
    description: "Production authentication system with password hashing (Argon2), JWT rotation, email verification, and role-based access control.",
    difficulty: "INTERMEDIATE",
    track: "BACKEND",
    techStack: ["Node.js", "Express", "JWT", "Prisma", "PostgreSQL"],
    tasks: [
      "Implement bcrypt/Argon2 password hashing with salt rounds",
      "Configure dual-token JWT: 15-min Access Token & 7-day HttpOnly Refresh Token",
      "Build RBAC middleware protecting /admin, /instructor, and /student routes",
      "Implement rate limiting against brute force login attacks"
    ]
  },
  {
    id: "p-6",
    title: "Markdown Developer Blog & CMS Platform",
    slug: "markdown-developer-blog",
    description: "A full-featured technical blogging platform supporting syntax-highlighted code snippets, tag filtering, and comments.",
    difficulty: "INTERMEDIATE",
    track: "BACKEND",
    techStack: ["Next.js App Router", "Prisma", "MDX", "Tailwind Typography"],
    tasks: [
      "Parse and render MDX articles with Prism.js / Shiki code styling",
      "Generate dynamic SEO metadata and OpenGraph social preview images",
      "Create author CMS panel for drafting and publishing articles",
      "Add nested discussion and threaded comment replies"
    ]
  },
  {
    id: "p-7",
    title: "Personal Finance & Expense Tracker API",
    slug: "expense-tracker-api",
    description: "RESTful microservice for tracking income, spending categories, recurring budgets, and generating monthly cash flow reports.",
    difficulty: "INTERMEDIATE",
    track: "DATABASE",
    techStack: ["Express", "TypeScript", "PostgreSQL", "Zod"],
    tasks: [
      "Design normalized relational schema for Transactions, Budgets, and Accounts",
      "Write SQL aggregations for monthly spending grouped by category",
      "Implement Zod schema validation on incoming expense payloads",
      "Generate CSV and JSON export endpoints"
    ]
  },
  {
    id: "p-8",
    title: "Production E-Commerce Platform with Cart & Stripe",
    slug: "production-ecommerce-store",
    description: "Comprehensive storefront featuring product filtering, inventory management, shopping cart, and Stripe Checkout payment flow.",
    difficulty: "ADVANCED",
    track: "FRONTEND",
    techStack: ["Next.js", "Stripe API", "Zustand", "Prisma", "Tailwind CSS"],
    tasks: [
      "Build catalog with multi-facet filters (category, price range, stock)",
      "Implement global shopping cart state with persistence and coupon codes",
      "Integrate Stripe Checkout webhook handling for order fulfillment",
      "Create customer order history and printable invoice views"
    ]
  },
  {
    id: "p-9",
    title: "Real-Time WebSocket Chat & Collaboration Room",
    slug: "realtime-websocket-chat",
    description: "Instant messaging application featuring chat channels, typing indicators, read receipts, and online status badges.",
    difficulty: "ADVANCED",
    track: "BACKEND",
    techStack: ["Node.js", "Socket.io", "Redis", "React"],
    tasks: [
      "Establish bidirectional WebSocket connections with heartbeat ping/pong",
      "Build multi-channel pub/sub messaging architecture backed by Redis",
      "Implement user presence telemetry (online, idle, typing status)",
      "Store encrypted chat history with cursor-based pagination"
    ]
  },
  {
    id: "p-10",
    title: "Developer Job Board & ATS Resume Pipeline",
    slug: "developer-job-board",
    description: "Two-sided marketplace connecting software engineers with hiring teams. Features salary filters, job applications, and candidate tracking.",
    difficulty: "ADVANCED",
    track: "DATABASE",
    techStack: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS"],
    tasks: [
      "Design job posting schema with remote/onsite tags and salary bands",
      "Build candidate application flow with PDF resume upload handler",
      "Implement recruiter Kanban board for moving candidates through interview stages",
      "Full-text search querying job descriptions and required skills"
    ]
  },
  {
    id: "p-11",
    title: "CodingLearningPoint Full-Stack LMS Platform",
    slug: "codinglearningpoint-lms",
    description: "The complete LMS platform you are using right now! Includes course catalog, lesson player, code playground, and certificates.",
    difficulty: "ADVANCED",
    track: "DEVOPS",
    techStack: ["Next.js App Router", "TypeScript", "Prisma", "Tailwind CSS", "Docker"],
    tasks: [
      "Implement 4-track curriculum hierarchy (Tracks -> Courses -> Modules -> Lessons)",
      "Build in-browser 3-pane live code execution playground",
      "Create automated quiz evaluation and certificate verification engine",
      "Dockerize with production multi-stage build and deploy on cloud infrastructure"
    ]
  }
];

export const ROADMAP_PILLARS = [
  {
    id: "pillar-1",
    title: "Track 1: Modern Frontend Development",
    subtitle: "User Interfaces, Accessibility & Client Performance",
    color: "from-blue-500 to-cyan-500",
    skills: [
      { name: "Semantic HTML5 & WAI-ARIA Accessibility", level: "Core" },
      { name: "CSS3 Flexbox, CSS Grid & Responsive Design", level: "Core" },
      { name: "Tailwind CSS Utility-First Styling", level: "Essential" },
      { name: "JavaScript ES6+ (Async, Closures, DOM)", level: "Core" },
      { name: "TypeScript Types, Interfaces & Generics", level: "Essential" },
      { name: "React 18 Hooks (useState, useEffect, useMemo)", level: "Core" },
      { name: "Next.js App Router & Server Components (RSC)", level: "Industry Standard" }
    ]
  },
  {
    id: "pillar-2",
    title: "Track 2: Backend Architecture & APIs",
    subtitle: "Business Logic, Security, Microservices & Data Pipelines",
    color: "from-emerald-500 to-teal-500",
    skills: [
      { name: "Node.js Runtime & V8 Event Loop Architecture", level: "Core" },
      { name: "Express.js RESTful API Routing & Middleware", level: "Core" },
      { name: "JWT Token Rotation & HttpOnly Security", level: "Security" },
      { name: "Input Validation with Zod & Sanitization", level: "Security" },
      { name: "WebSockets & Event-Driven Realtime Messaging", level: "Advanced" },
      { name: "API Rate Limiting, CORS & OWASP Compliance", level: "Security" }
    ]
  },
  {
    id: "pillar-3",
    title: "Track 3: Database Engineering & ORMs",
    subtitle: "Data Modeling, Indexing, ACID Transactions & Storage",
    color: "from-amber-500 to-orange-500",
    skills: [
      { name: "Relational Modeling & Normalization (1NF to 3NF)", level: "Core" },
      { name: "PostgreSQL Advanced Queries & Joins", level: "Core" },
      { name: "B-Tree Indexes & Query Execution Plans", level: "Performance" },
      { name: "Prisma ORM Migrations & Type-Safe Queries", level: "Modern Stack" },
      { name: "MongoDB NoSQL Document Aggregations", level: "Alternative" },
      { name: "Redis Caching & Session Management", level: "Performance" }
    ]
  },
  {
    id: "pillar-4",
    title: "Track 4: DevOps, Containers & Deployment",
    subtitle: "Automation, Reliability, Cloud Infrastructure & Monitoring",
    color: "from-purple-500 to-indigo-500",
    skills: [
      { name: "Git & GitHub Trunk-Based Development", level: "Essential" },
      { name: "Docker Containerization & Multi-Stage Builds", level: "Essential" },
      { name: "Automated Vitest / Jest Unit Testing", level: "Quality" },
      { name: "GitHub Actions CI/CD Pipeline Automation", level: "Automation" },
      { name: "Vercel, AWS & Cloudflare CDN Edge Deployment", level: "Production" },
      { name: "Custom Domain DNS (A, CNAME, SSL/TLS)", level: "Networking" }
    ]
  }
];

export const QUIZZES: Quiz[] = [
  {
    id: "quiz-fe-1",
    title: "Frontend Engineering & Next.js Certification Exam",
    track: "FRONTEND",
    passingScore: 70,
    questions: [
      {
        id: "q-1",
        prompt: "In Next.js App Router, which file convention designates the root layout shared across all child pages?",
        options: ["app/root.jsx", "app/layout.tsx", "pages/_app.tsx", "app/template.tsx"],
        correctIdx: 1,
        explanation: "`app/layout.tsx` is the mandatory root layout in Next.js App Router that wraps all sub-routes."
      },
      {
        id: "q-2",
        prompt: "What is the primary benefit of React Server Components (RSC) in Next.js?",
        options: [
          "They replace CSS stylesheets completely",
          "They execute on the server and send 0KB of JavaScript client bundle to the browser",
          "They allow running Python scripts directly in JSX",
          "They disable browser caching"
        ],
        correctIdx: 1,
        explanation: "RSC renders on the server and streams HTML/payload without shipping component JS code to the browser."
      },
      {
        id: "q-3",
        prompt: "Which HTML5 attribute must be used on an input element to provide accessible labels to assistive screen readers when no visible text tag is present?",
        options: ["alt", "aria-label", "title-tag", "screen-reader"],
        correctIdx: 1,
        explanation: "`aria-label` provides an explicit string label that screen readers announce to assistive technology users."
      },
      {
        id: "q-4",
        prompt: "In Tailwind CSS, which class sets a flexible grid container that adapts columns based on available width without media queries?",
        options: ["grid grid-cols-3", "grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))]", "flex flex-wrap", "display-grid-fluid"],
        correctIdx: 1,
        explanation: "`grid-cols-[repeat(auto-fit,minmax(250px,1fr))]` provides fluid auto-fitting responsive columns."
      }
    ]
  },
  {
    id: "quiz-be-1",
    title: "Backend & System Design Certification Exam",
    track: "BACKEND",
    passingScore: 70,
    questions: [
      {
        id: "q-be-1",
        prompt: "Why should sensitive JWT authentication tokens be stored in HttpOnly cookies rather than localStorage?",
        options: [
          "LocalStorage cookies expire automatically every 5 minutes",
          "HttpOnly cookies cannot be accessed by client-side JavaScript, protecting against XSS token theft",
          "HttpOnly cookies compress JSON data faster",
          "LocalStorage cannot store strings longer than 100 characters"
        ],
        correctIdx: 1,
        explanation: "HttpOnly cookies prevent malicious third-party scripts from reading authentication tokens via XSS vulnerabilities."
      },
      {
        id: "q-be-2",
        prompt: "What does the ACID transaction property 'Isolation' guarantee in PostgreSQL?",
        options: [
          "Data is backed up on an isolated secondary disk",
          "Concurrent transactions execute without interfering with one another's intermediate states",
          "Every database query must run through an isolated Docker container",
          "All tables must have single-column primary keys"
        ],
        correctIdx: 1,
        explanation: "Isolation ensures that concurrent operations do not result in dirty reads or phantom data anomalies."
      }
    ]
  }
];

export const PLAYGROUND_CHALLENGES = [
  {
    id: "ch-1",
    title: "1. Responsive Glassmorphic Card",
    desc: "Build a modern glassmorphic card with blur effect, vibrant gradient border, and hover elevation.",
    html: `<div class="card">\n  <h2>Coding Learning Point Glassmorphism</h2>\n  <p>Learn modern CSS backdrop filters and gradients.</p>\n  <button class="btn">Explore Track</button>\n</div>`,
    css: `body {\n  background: #0f172a;\n  color: #fff;\n  font-family: sans-serif;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 100vh;\n}\n.card {\n  background: rgba(255, 255, 255, 0.05);\n  backdrop-filter: blur(16px);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 16px;\n  padding: 32px;\n  max-width: 320px;\n  box-shadow: 0 20px 40px rgba(0,0,0,0.4);\n  transition: transform 0.3s;\n}\n.card:hover {\n  transform: translateY(-6px);\n}\n.btn {\n  background: #22c55e;\n  color: #000;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  font-weight: bold;\n  cursor: pointer;\n}`,
    js: `document.querySelector('.btn').addEventListener('click', () => {\n  alert('Coding Learning Point Challenge Complete!');\n});`
  },
  {
    id: "ch-2",
    title: "2. Interactive JavaScript Counter",
    desc: "Build a stateful counter widget with increment, decrement, and reset controls.",
    html: `<div class="counter-box">\n  <h1 id="count">0</h1>\n  <div class="actions">\n    <button id="dec">-</button>\n    <button id="reset">Reset</button>\n    <button id="inc">+</button>\n  </div>\n</div>`,
    css: `body { background: #0b0f19; color: #fff; font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; }\n.counter-box { text-align: center; background: #1e293b; padding: 40px; border-radius: 12px; }\n#count { font-size: 54px; margin: 10px 0 20px; color: #38bdf8; }\nbutton { padding: 10px 18px; margin: 4px; font-size: 18px; border-radius: 6px; border: none; cursor: pointer; background: #334155; color: #fff; font-weight: bold; }\nbutton:hover { background: #475569; }`,
    js: `let count = 0;\nconst display = document.getElementById('count');\ndocument.getElementById('inc').onclick = () => { count++; display.innerText = count; };\ndocument.getElementById('dec').onclick = () => { count--; display.innerText = count; };\ndocument.getElementById('reset').onclick = () => { count = 0; display.innerText = count; };`
  }
];

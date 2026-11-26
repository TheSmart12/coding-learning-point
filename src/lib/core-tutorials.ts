import type { LearningCourse } from './career-courses';

export const CORE_TUTORIALS: LearningCourse[] = [
  {
    id: "computer-science-foundations",
    title: "Computer science fundamentals",
    track: "FULLSTACK",
    level: "Beginner to intermediate",
    why: "Learn how an operating system shares CPU time and memory, then trace how an application reads a network stream. The examples are small JavaScript simulations you can run with Node.js.",
    source: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    jobPrep: false,
    prerequisite: {"label":"JavaScript loops and functions","href":"/learning/javascript-foundations"},
    outcomes: ["Trace a basic CPU schedule.","Translate a virtual address in a simple page table.","Identify message boundaries in a stream."],
    lessons: [
      {
        title: "Processes and round-robin scheduling",
        concept: "A process is a running program with its own resources, such as an address space. When several programs are ready on one CPU, the operating system chooses who runs next.\n\nRound-robin gives the next ready job up to one time slice. Any job with work left goes to the back of the queue. This model assumes all jobs arrive at time zero.",
        example: String.raw`function schedule(jobs, quantum) {
  const queue = jobs.map(job => ({ ...job }));
  const slices = [];
  let time = 0;
  for (let head = 0; head < queue.length; head++) {
    const job = queue[head];
    const length = Math.min(job.work, quantum);
    slices.push({ name: job.name, end: time + length });
    time += length;
    if (job.work > length) queue.push({ ...job, work: job.work - length });
  }
  return slices;
}

const jobs = [{ name: 'editor', work: 3 }, { name: 'render', work: 4 }, { name: 'sync', work: 1 }];
console.log(JSON.stringify(schedule(jobs, 2)));`,
        expectedOutput: "[{\"name\":\"editor\",\"end\":2},{\"name\":\"render\",\"end\":4},{\"name\":\"sync\",\"end\":5},{\"name\":\"editor\",\"end\":6},{\"name\":\"render\",\"end\":8}]",
        walkthrough: "Editor and render each get two time units. Sync finishes after one. Editor then uses its last unit, and render finishes at time 8.",
        pitfalls: ["Use positive work and a positive quantum. A zero-length slice makes no progress.","Actual schedulers also handle jobs that arrive later, jobs that wait for I/O, and priorities."],
        exercise: "Given a list of slices, return the final completion time for each job. For a job with slices ending at 2 and 6, the result should be 6.",
        solutionHint: "Walk through the slices in order and overwrite the time for each job when it appears again.",
        solution: String.raw`function completionTimes(slices) {
  const times = new Map();
  for (const slice of slices) times.set(slice.name, slice.end);
  return Object.fromEntries(times);
}

console.log(JSON.stringify(completionTimes([
  { name: 'editor', end: 2 }, { name: 'sync', end: 3 }, { name: 'editor', end: 6 },
])));`,
      },
      {
        title: "Threads and independent asynchronous tasks",
        concept: "Threads in one process share resources such as its memory, while each thread keeps its own call stack. An asynchronous JavaScript task can pause while waiting for a result. Asynchronous code can overlap waiting without requiring a thread for each task.\n\nIf two tasks can produce their own answers, let each return a result and combine those results afterwards.",
        example: String.raw`async function countPages(pages) {
  return pages.length;
}

async function main() {
  const counts = await Promise.all([
    countPages(['Intro', 'Practice']),
    countPages(['Examples', 'Quiz', 'Review']),
  ]);
  console.log(counts.join(' + ') + ' = ' + counts.reduce((sum, count) => sum + count, 0));
}

main();`,
        expectedOutput: "2 + 3 = 5",
        walkthrough: "The first task returns 2 and the second returns 3. Promise.all keeps their input order. The reduction adds the two counts after they are available.",
        pitfalls: ["A Promise can represent waiting for work. Its presence alone does not move CPU-heavy JavaScript to a separate thread.","Promise.all rejects when an input rejects. Other tasks that already started may still run."],
        exercise: "Use Promise.all to return the counts and the total for three lesson groups. Test it with an empty group.",
        solutionHint: "Convert each group into a promise for its count and use zero as the starting value for the reduction.",
        solution: String.raw`async function summarize(groups) {
  const counts = await Promise.all(groups.map(async pages => pages.length));
  return { counts, total: counts.reduce((sum, count) => sum + count, 0) };
}

summarize([['Intro'], [], ['Practice', 'Review']]).then(result => console.log(JSON.stringify(result)));`,
      },
      {
        title: "Virtual memory and page offsets",
        concept: "A virtual address is the address a program sees. A page table maps virtual pages to locations in physical memory. The offset within the page stays the same during translation.\n\nIn this small model, page sizes are fixed at 16 bytes. Divide an address by 16 and round down to find its virtual page. The remainder is the offset.",
        example: String.raw`function translate(address, pageSize, pages) {
  const page = Math.floor(address / pageSize);
  const offset = address % pageSize;
  return pages.has(page) ? pages.get(page) * pageSize + offset : null;
}

const mapping = new Map([[0, 4], [2, 6]]);
console.log(translate(37, 16, mapping));
console.log(translate(19, 16, mapping));`,
        expectedOutput: "101\nnull",
        walkthrough: "Address 37 is on virtual page 2 at offset 5. The mapping places it on physical page 6, so the physical byte address is 6 × 16 + 5 = 101. Address 19 is on unmapped page 1.",
        pitfalls: ["Apply the page mapping only to the page number. Preserve the byte offset.","The model assumes nonnegative integer addresses and a positive page size. A real OS decides how to handle a missing mapping."],
        exercise: "Write a function that checks whether two addresses belong to the same virtual page. Check 31 and 32, then 33 and 47, using 16-byte pages.",
        solutionHint: "Compare the two address quotients after rounding them down.",
        solution: String.raw`function samePage(a, b, size) {
  return Math.floor(a / size) === Math.floor(b / size);
}

console.log(samePage(31, 32, 16));
console.log(samePage(33, 47, 16));`,
      },
      {
        title: "TCP byte streams and message boundaries",
        concept: "TCP delivers an ordered stream of bytes. An application protocol decides where one message ends and the next begins. A callback can receive half a message or several messages together.\n\nThis example uses newline-delimited ASCII messages. Keep an incomplete line between chunks and emit it only when a newline arrives.",
        example: String.raw`function readLines(chunks) {
  const lines = [];
  let pending = '';
  for (const chunk of chunks) {
    const parts = (pending + chunk).split('\n');
    pending = parts.pop();
    lines.push(...parts);
  }
  return { lines, pending };
}

console.log(JSON.stringify(readLines(['AQ-', '12\nBB-04\npa', 'rt'])));`,
        expectedOutput: "{\"lines\":[\"AQ-12\",\"BB-04\"],\"pending\":\"part\"}",
        walkthrough: "The first chunk has no newline, so AQ- is saved. The second chunk completes AQ-12 and BB-04 and leaves pa pending. The last chunk extends that remainder to part.",
        pitfalls: ["A read boundary belongs to the transport. Check the delimiter defined by your protocol.","Use a streaming decoder for real UTF-8 data, where a character may span chunks. Limit buffered data and define how to handle incomplete input when the connection closes."],
        exercise: "Return the number of complete nonempty messages. For chunks ['a', 'b\\n\\n', 'partial'], count only the completed message ab.",
        solutionHint: "Split the combined remainder and chunk on each newline. Keep the final element as the next remainder.",
        solution: String.raw`function countMessages(chunks) {
  let pending = '';
  let count = 0;
  for (const chunk of chunks) {
    const parts = (pending + chunk).split('\n');
    pending = parts.pop();
    count += parts.filter(Boolean).length;
  }
  return count;
}

console.log(countMessages(['a', 'b\n\n', 'partial']));`,
      },
    ],
    quiz: [
      {
        question: "Where does round-robin place a job that used its slice and still has work?",
        options: ["At the back of the ready queue","At the front every time","In completed jobs","In the page table"],
        correct: 0,
        explanation: "Putting it behind other ready jobs gives those jobs a turn.",
      },
      {
        question: "What does Promise.all preserve in its result array?",
        options: ["Completion order","Input order","Operating system thread order","Alphabetical order"],
        correct: 1,
        explanation: "Result indexes correspond to input promise indexes.",
      },
      {
        question: "What stays the same in a straightforward page translation?",
        options: ["The physical page number","The virtual page number","The offset inside the page","The total memory size"],
        correct: 2,
        explanation: "The page number changes through the mapping. The byte offset is reused.",
      },
      {
        question: "A stream chunk ends before a newline. How should the parser handle it?",
        options: ["Emit a complete message","Discard the chunk","Treat it as two messages","Keep the unfinished text for the next chunk"],
        correct: 3,
        explanation: "The delimiter marks completion, so the pending text may belong to a later complete message.",
      },
    ],
  },
  {
    id: "developer-tools-foundations",
    title: "Developer tools with PowerShell, Git and Node.js",
    track: "DEVOPS",
    level: "Beginner",
    why: "Practice commands you use on real projects. Each exercise has a short expected result. The Git labs create temporary repositories and use a local Git installation.",
    source: "https://git-scm.com/book/en/v2",
    jobPrep: false,
    outcomes: ["Filter and sort records with a PowerShell pipeline.","Inspect staged changes and compare Git branches.","Write a repeatable Node.js check."],
    lessons: [
      {
        title: "Filter and sort records with a pipeline",
        concept: "A pipeline sends the result of one command into the next command. In PowerShell, these results can be objects with named properties. A filter can read a Status property directly, and a sort can use the Title property.",
        example: String.raw`$rows = @(
  [pscustomobject]@{Title = 'SQL joins'; Status = 'published'}
  [pscustomobject]@{Title = 'Arrays'; Status = 'published'}
  [pscustomobject]@{Title = 'Loops'; Status = 'draft'}
)
$rows | Where-Object Status -eq 'published' | Sort-Object Title | Select-Object -ExpandProperty Title`,
        expectedOutput: "Arrays\nSQL joins",
        walkthrough: "The filter keeps Arrays and SQL joins. Sorting by Title puts Arrays first. Expanding Title prints one title per line.",
        pitfalls: ["Put the filter before the projection if the filter still needs the Status property.","Use -ExpandProperty when you want the raw property values on the output."],
        exercise: "Count only draft records. Verify that the three sample rows yield 1.",
        solutionHint: "Put the filtered pipeline in parentheses and read its Count property.",
        solution: String.raw`$rows = @(
  [pscustomobject]@{Title = 'SQL joins'; Status = 'published'}
  [pscustomobject]@{Title = 'Arrays'; Status = 'published'}
  [pscustomobject]@{Title = 'Loops'; Status = 'draft'}
)
@($rows | Where-Object Status -eq 'draft').Count`,
      },
      {
        title: "Git working tree and staging area",
        concept: "The working tree contains the files you can edit. Staging records the exact version you want in your next commit. Editing a file after staging it can leave a staged change and a newer working-tree change for the same path.",
        example: String.raw`$lab = Join-Path ([IO.Path]::GetTempPath()) ('clp-git-lab-' + [guid]::NewGuid())
git init -q $lab
$lesson = Join-Path $lab 'lesson.txt'
Set-Content -LiteralPath $lesson -Value 'Write the example.'
git -C $lab add lesson.txt
Add-Content -LiteralPath $lesson -Value 'Add expected output.'
git -C $lab diff --cached --name-only
git -C $lab diff --name-only`,
        expectedOutput: "lesson.txt\nlesson.txt",
        walkthrough: "The staged version contains the first line. The saved file also contains a second line. The staged and working-tree comparisons both list lesson.txt.",
        pitfalls: ["Check git diff for edits after staging and git diff --cached for what is ready to commit.","Use git -C with the lab path so these commands operate in the practice repository."],
        exercise: "Restage the file after the second edit. Check that git diff --name-only produces no paths and git diff --cached --name-only still lists lesson.txt.",
        solutionHint: "Run git add again after editing. The staged snapshot then matches the working-tree version.",
        solution: String.raw`$lab = Join-Path ([IO.Path]::GetTempPath()) ('clp-git-lab-' + [guid]::NewGuid())
git init -q $lab
$lesson = Join-Path $lab 'lesson.txt'
Set-Content -LiteralPath $lesson -Value 'Write the example.'
git -C $lab add lesson.txt
Add-Content -LiteralPath $lesson -Value 'Add expected output.'
git -C $lab add lesson.txt
git -C $lab diff --name-only
git -C $lab diff --cached --name-only`,
      },
      {
        title: "Git branches and reviewing a change",
        concept: "A branch name points to a commit. Create a new branch before making an independent change. Comparing branches helps you see the file changes before bringing branches together.\n\nIn PowerShell with Git 2.28 or newer, initialize a practice repository with a main branch and create a separate branch for a tutorial edit.",
        example: String.raw`$lab = Join-Path ([IO.Path]::GetTempPath()) ('clp-git-lab-' + [guid]::NewGuid())
git init -q -b main $lab
Set-Content -LiteralPath (Join-Path $lab 'outline.txt') -Value 'Introduction'
git -C $lab add outline.txt
git -C $lab -c user.name='CLP Lab' -c user.email='lab@example.test' -c commit.gpgsign=false commit -qm 'Start outline'
git -C $lab switch -qc practice
Add-Content -LiteralPath (Join-Path $lab 'outline.txt') -Value 'Add practice'
git -C $lab add outline.txt
git -C $lab -c user.name='CLP Lab' -c user.email='lab@example.test' -c commit.gpgsign=false commit -qm 'Add practice'
git -C $lab branch --show-current
git -C $lab diff --name-only main practice`,
        expectedOutput: "practice\noutline.txt",
        walkthrough: "Main points to the first commit. Both branches start there. After the new commit, practice includes a second line in outline.txt. The branch comparison identifies that file.",
        pitfalls: ["A branch comparison reads committed snapshots. Inspect working-tree changes separately.","Create the branch from the starting commit you want to build on."],
        exercise: "Make one commit on a review branch that does not exist on main. Print its subject with git log --format=%s main..review.",
        solutionHint: "In a commit range, main..review means commits reachable from review that are not reachable from main.",
        solution: String.raw`$lab = Join-Path ([IO.Path]::GetTempPath()) ('clp-git-lab-' + [guid]::NewGuid())
git init -q -b main $lab
Set-Content -LiteralPath (Join-Path $lab 'outline.txt') -Value 'Introduction'
git -C $lab add outline.txt
git -C $lab -c user.name='CLP Lab' -c user.email='lab@example.test' -c commit.gpgsign=false commit -qm 'Start outline'
git -C $lab switch -qc review
Add-Content -LiteralPath (Join-Path $lab 'outline.txt') -Value 'Review example'
git -C $lab add outline.txt
git -C $lab -c user.name='CLP Lab' -c user.email='lab@example.test' -c commit.gpgsign=false commit -qm 'Review example'
git -C $lab log --format=%s main..review`,
      },
      {
        title: "Run repeatable checks with Node.js",
        concept: "A repeatable check states what an input should produce. If the result differs, the process should fail. That lets the same check protect future edits or run in continuous integration.\n\nSave the snippet as check.cjs and run node check.cjs. Node's built-in assert module stops the script if a check fails.",
        example: String.raw`const assert = require('node:assert/strict');

function normalizeTag(label) {
  return label.trim().toLowerCase();
}

assert.equal(normalizeTag(' SQL '), 'sql');
assert.equal(normalizeTag(''), '');
console.log('2 checks passed');`,
        expectedOutput: "2 checks passed",
        walkthrough: "The first input verifies trimming and lowercase conversion. The second checks empty input. Execution reaches the final message only when both assertions pass.",
        pitfalls: ["Test actual returned values and include an edge case.","Keep the success message after the assertions so a failure cannot appear to pass."],
        exercise: "Write an assertion for a label containing only spaces. Then assert that internal spaces are preserved.",
        solutionHint: "Compare the result for '   ' with an empty string and ' Data Science ' with 'data science'.",
        solution: String.raw`const assert = require('node:assert/strict');

function normalizeTag(label) {
  return label.trim().toLowerCase();
}

assert.equal(normalizeTag('   '), '');
assert.equal(normalizeTag(' Data Science '), 'data science');
console.log('2 edge cases passed');`,
      },
    ],
    quiz: [
      {
        question: "Which PowerShell stage should read Status before a title-only projection?",
        options: ["Where-Object","Select-Object -ExpandProperty Title","git status","Set-Content"],
        correct: 0,
        explanation: "Where-Object can keep rows based on Status while the pipeline still carries the full objects.",
      },
      {
        question: "What does git diff --cached show before committing?",
        options: ["Only untracked files","Staged changes","All remote commits","Only changes after the last git add"],
        correct: 1,
        explanation: "The cached comparison reads the staging area against the current commit.",
      },
      {
        question: "Which commits does main..review select?",
        options: ["Every commit on main","Commits reachable from either branch","Commits on review that main cannot reach","Unstaged files"],
        correct: 2,
        explanation: "The left side is excluded from the set of commits reachable from the right side.",
      },
      {
        question: "Where should a check script print its success message?",
        options: ["Before all checks","On every invocation","Before importing assertions","After the assertions succeed"],
        correct: 3,
        explanation: "The message should run only when execution reaches it after the checks.",
      },
    ],
  },
];

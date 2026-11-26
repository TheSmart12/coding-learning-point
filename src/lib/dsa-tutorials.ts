import type { LearningCourse } from './career-courses';

export const DSA_TUTORIALS: LearningCourse = {
  id: "dsa-javascript",
  title: "Data Structures and Algorithms in JavaScript",
  track: "FULLSTACK",
  level: "Beginner to intermediate",
  why: "Learn to choose a data structure, trace an algorithm by hand, and test the edge cases. Run each worked example as a standalone JavaScript file in Node.js.",
  prerequisite: { label: 'JavaScript loops, functions and arrays', href: '/learning/javascript-foundations' },
  source: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
  jobPrep: false,
  outcomes: [
    "Predict how runtime and extra memory grow as the input gets larger.",
    "Choose between a scan, a map, a stack, a queue, and a sorted array.",
    "Trace recursive tree calls and find a shortest route in an unweighted graph.",
  ],
  lessons: [
    {
      title: "Array scans and Big O",
      concept: "An array keeps items in order. If you already know an index, you can read the item there directly. If the records are unsorted and you need the first one that matches a condition, visit items in order and stop as soon as the condition holds.\n\nBig O describes how work grows with input size. A scan can stop after one check when the first item matches. When the last item matches or there is no match, it can check all n items. Returning early improves some runs while the worst-case bound remains O(n).",
      example: `function firstOpenSlot(slots) {
  for (let index = 0; index < slots.length; index++) {
    if (slots[index]) return index;
  }
  return -1;
}

console.log(firstOpenSlot([false, true, true]));
console.log(firstOpenSlot([false, false]));`,
      expectedOutput: "1\n-1",
      walkthrough: "At index 0, the slot is closed, so the loop advances. At index 1, the slot is open. The function returns 1 immediately. Index 2 is never read.\n\nIn the second call, both checks fail. The loop finishes and returns -1. An empty array reaches the same return without entering the loop.",
      complexity: {"time":"O(n) in the worst case for n slots, with O(1) work per check.","space":"O(1) for the loop index and return value."},
      pitfalls: ["Use index < slots.length. The last valid index is slots.length − 1.","Check for a result of -1 explicitly. An open slot at index 0 is a valid match."],
      exercise: "Write countOpenSlots(slots) to count all open slots. Check that [true, false, true] returns 2 and an empty array returns 0. Explain why the count must check every slot.",
      solutionHint: "Start a counter at zero. Increment it for every true value and return it once the loop finishes.",
      solution: `function countOpenSlots(slots) {
  let count = 0;
  for (const isOpen of slots) {
    if (isOpen) count++;
  }
  return count;
}`,
    },
    {
      title: "Hash maps and frequency counting",
      concept: "Use a map when you need to keep a value for each key, such as the number of times a workshop badge was scanned. On each scan, look up the badge, treat a missing count as zero, and increment it. This replaces repeatedly rescanning the input for each distinct badge.\n\nJavaScript Map preserves the insertion order of keys during iteration. Updating a key changes its count while preserving its original position.",
      example: `function countBadgeScans(scans) {
  const counts = new Map();
  for (const badge of scans) {
    counts.set(badge, (counts.get(badge) ?? 0) + 1);
  }
  return [...counts];
}

const scans = ['mira', 'dev', 'mira', 'jo', 'dev', 'mira'];
console.log(JSON.stringify(countBadgeScans(scans)));`,
      expectedOutput: "[[\"mira\",3],[\"dev\",2],[\"jo\",1]]",
      walkthrough: "The first two scans create mira → 1 and dev → 1. Seeing mira again changes her count to 2. The first jo scan adds a third key.\n\nThe last two scans update dev to 2 and mira to 3. The output still lists the keys in first-appearance order.",
      complexity: {"time":"O(n) under the usual expected constant-time hash lookup assumption. JavaScript does not guarantee a specific hash-table implementation.","space":"O(u) for u distinct badges, including the returned entries."},
      pitfalls: ["Map.get returns undefined for an absent key. Adding 1 to undefined yields NaN.","Use Map when keys could be strings such as '__proto__' or when different key types must stay distinct."],
      exercise: "Using a Set, write firstRepeatedBadge(scans). Return the badge whose second appearance occurs first, or null when all badges are unique. For ['mira','dev','dev','mira'], the result should be 'dev'.",
      solutionHint: "Check whether the current badge is already in the set before adding it.",
      solution: `function firstRepeatedBadge(scans) {
  const seen = new Set();
  for (const badge of scans) {
    if (seen.has(badge)) return badge;
    seen.add(badge);
  }
  return null;
}`,
    },
    {
      title: "Fixed-size sliding windows",
      concept: "A fixed-size window represents k consecutive items. Imagine choosing the busiest two-hour cover shift from hourly repair counts. Consecutive candidate shifts share most of their items, so the next sum can reuse the previous sum.\n\nCompute the first window sum once. Sliding one position removes the outgoing item and adds the incoming item. Keep the largest sum seen so far. The same method works for signed adjustments and all-negative data.",
      example: `function largestWindowSum(adjustments, width) {
  if (!Number.isInteger(width) || width < 1 || width > adjustments.length) {
    return null;
  }

  let sum = 0;
  for (let i = 0; i < width; i++) sum += adjustments[i];
  let best = sum;

  for (let end = width; end < adjustments.length; end++) {
    sum += adjustments[end] - adjustments[end - width];
    best = Math.max(best, sum);
  }
  return best;
}

console.log(largestWindowSum([-4, 8, -2, 9, -5], 2));
console.log(largestWindowSum([-8, -2, -4], 2));`,
      expectedOutput: "7\n-6",
      walkthrough: "The first two-item window is [-4, 8], with sum 4. Replace -4 with -2 to get sum 6. Replace 8 with 9 to get sum 7. Replace -2 with -5 to get sum 4.\n\nThe maximum is 7. In the all-negative example, the windows have sums -10 and -6, so the result is -6.",
      complexity: {"time":"O(n) for n values. Adding the first k items and advancing through the other n − k items totals n iterations.","space":"O(1) for the indices and running sums."},
      lab: "sliding-window",
      pitfalls: ["Initialize best from the first valid sum. Starting at zero is wrong when all windows have negative sums.","The item leaving the window is at end − width, where end is the index of the item entering."],
      exercise: "Write bestShift(adjustments, width) to return both start and sum. Break ties by keeping the earliest start. Check that [3, 1, 3], width 2 produces {start: 0, sum: 4}. Return null for an invalid width.",
      solutionHint: "When the running sum strictly exceeds the best sum, store the new start index as end − width + 1.",
      solution: `function bestShift(adjustments, width) {
  if (!Number.isInteger(width) || width < 1 || width > adjustments.length) {
    return null;
  }

  let sum = 0;
  for (let i = 0; i < width; i++) sum += adjustments[i];
  let best = { start: 0, sum };

  for (let end = width; end < adjustments.length; end++) {
    sum += adjustments[end] - adjustments[end - width];
    if (sum > best.sum) best = { start: end - width + 1, sum };
  }
  return best;
}`,
    },
    {
      title: "Binary search for the first matching position",
      concept: "A sorted list lets you rule out half of the remaining positions after each comparison. Lower bound returns the first index whose value is greater than or equal to the target. It returns the array length when every value is smaller. The result is also the position where you could insert the target and keep the list sorted.\n\nMaintain two boundaries. Every position before left contains a value below the target. Every position at or after right contains a value at least as large as the target. The loop ends when the two boundaries meet.",
      example: `function lowerBound(shelfCodes, target) {
  let left = 0;
  let right = shelfCodes.length;

  while (left < right) {
    const middle = left + Math.floor((right - left) / 2);
    if (shelfCodes[middle] < target) left = middle + 1;
    else right = middle;
  }
  return left;
}

const shelfCodes = [12, 19, 19, 37, 61];
console.log(lowerBound(shelfCodes, 19));
console.log(lowerBound(shelfCodes, 70));`,
      expectedOutput: "1\n5",
      walkthrough: "Start with left = 0 and right = 5. Middle is 2, with code 19. Keep that position as a possible answer by setting right to 2.\n\nMiddle is now 1, also code 19. Set right to 1. Then middle is 0, with code 12. Set left to 1. The boundaries meet at 1, the first shelf with code 19.\n\nFor target 70, every checked code is smaller. Left reaches 5, which is the insertion position after the last element.",
      complexity: {"time":"O(log n) comparisons on a sorted, indexable array of n elements.","space":"O(1) for the boundary indices."},
      lab: "binary-search",
      pitfalls: ["Check that your input is sorted ascending. An unsorted array removes the property that justifies skipping half.","Continue searching left when the middle equals the target. Returning immediately can select a later duplicate.","Lower bound can point at an insertion position. Verify equality separately when the caller needs an exact match."],
      exercise: "Write firstShelfMatch(shelfCodes, target) using lower bound. Return the first exact index or -1. Verify that [12, 19, 19, 37] returns 1 for 19 and -1 for 20, and that an empty array returns -1.",
      solutionHint: "After lower bound finishes, require an in-range index and an exact match.",
      solution: `function firstShelfMatch(shelfCodes, target) {
  let left = 0;
  let right = shelfCodes.length;
  while (left < right) {
    const middle = left + Math.floor((right - left) / 2);
    if (shelfCodes[middle] < target) left = middle + 1;
    else right = middle;
  }
  return left < shelfCodes.length && shelfCodes[left] === target ? left : -1;
}`,
    },
    {
      title: "Insertion sort and stable ties",
      concept: "Insertion sort grows a sorted prefix one item at a time. Take the next item, shift larger items one slot to the right, and insert it into the gap. A stable sort preserves the input order of records with equal keys, which matters when tasks with the same priority should stay in arrival order.\n\nInsertion sort is handy for short or nearly sorted inputs. A descending input forces each new item to move past every earlier item.",
      example: `function sortJobsByPriority(jobs) {
  const sorted = jobs.slice();
  for (let i = 1; i < sorted.length; i++) {
    const next = sorted[i];
    let j = i - 1;
    while (j >= 0 && sorted[j].priority > next.priority) {
      sorted[j + 1] = sorted[j];
      j--;
    }
    sorted[j + 1] = next;
  }
  return sorted;
}

const jobs = [
  { id: 'label', priority: 3 },
  { id: 'repair', priority: 1 },
  { id: 'check', priority: 1 },
];
console.log(JSON.stringify(sortJobsByPriority(jobs).map(job => job.id)));`,
      expectedOutput: "[\"repair\",\"check\",\"label\"]",
      walkthrough: "Initially [label] is sorted. Repair has priority 1, so label shifts right and repair takes the first position.\n\nCheck also has priority 1. Shift label right again, then stop at repair because their priorities are equal. Check is inserted after repair, preserving arrival order among ties.",
      complexity: {"time":"O(n²) for n jobs in the worst case. An already sorted input takes O(n) because there are no shifts.","space":"O(n) for the copied array. The insertion loop uses O(1) additional working space."},
      pitfalls: ["Use a strict greater-than comparison to avoid moving equal keys past one another.","Save the item being inserted before shifting. A shift can overwrite its original slot."],
      exercise: "Implement insertion sort for numeric temperatures and return a new ascending array. For [4, -1, 4, 0], expect [-1, 0, 4, 4]. Verify the original array still contains [4, -1, 4, 0].",
      solutionHint: "Copy the array first. Compare numbers directly instead of selecting a priority field.",
      solution: `function sortTemperatures(values) {
  const sorted = values.slice();
  for (let i = 1; i < sorted.length; i++) {
    const value = sorted[i];
    let j = i - 1;
    while (j >= 0 && sorted[j] > value) {
      sorted[j + 1] = sorted[j];
      j--;
    }
    sorted[j + 1] = value;
  }
  return sorted;
}`,
    },
    {
      title: "Stacks and nested brackets",
      concept: "A stack is last-in, first-out. The opening bracket you saw most recently is the first one you must close. This makes a stack a natural fit for nested brackets, undo history, and depth-first traversal.\n\nPush opening brackets. For each closing bracket, pop and compare against the expected opening bracket. Ignore other characters for this exercise. At the end, a valid input has no pending opening brackets.",
      example: `function bracketsMatch(text) {
  const expected = new Map([[')', '('], [']', '['], ['}', '{']]);
  const openings = new Set(expected.values());
  const stack = [];

  for (const char of text) {
    if (openings.has(char)) stack.push(char);
    else if (expected.has(char) && stack.pop() !== expected.get(char)) return false;
  }
  return stack.length === 0;
}

console.log(bracketsMatch('room{row[A](B)}'));
console.log(bracketsMatch('room{row[A}(B)]'));`,
      expectedOutput: "true\nfalse",
      walkthrough: "On the valid input, push {, then [. The closing ] pops [. Opening ( is pushed and the next ) removes it. The final } pops { and the stack is empty.\n\nOn the invalid input, the first closing bracket is }. The top of the stack is [, so the pair fails immediately.",
      complexity: {"time":"O(n) for n characters with constant-time pushes, pops, and checks against the fixed bracket types.","space":"O(d) for maximum unmatched nesting depth d. This can reach O(n)."},
      pitfalls: ["Equal counts of each bracket type do not prove valid nesting. The sequence ([)] has equal counts and invalid order.","Check for leftover opening brackets after finishing the scan."],
      exercise: "Write firstBracketError(text). Return the index of the first unmatched or mismatched closing bracket. Return text.length if opening brackets are left at the end, or -1 for valid nesting. Verify that '([)]' returns 2 and '[(' returns 2.",
      solutionHint: "Iterate by index so you can return the exact position where the stack first disagrees with a closer.",
      solution: `function firstBracketError(text) {
  const expected = new Map([[')', '('], [']', '['], ['}', '{']]);
  const openings = new Set(expected.values());
  const stack = [];

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (openings.has(char)) stack.push(char);
    else if (expected.has(char) && stack.pop() !== expected.get(char)) return i;
  }
  return stack.length ? text.length : -1;
}`,
    },
    {
      title: "Queues and first-in, first-out scheduling",
      concept: "A queue serves the earliest waiting item first. As a service desk receives requests, append each new request behind the others. A two-stack queue implements this order with push and pop operations at the ends of arrays.\n\nIncoming holds new items. Outgoing holds the items ready to serve. When outgoing is empty, moving all items from incoming to outgoing reverses their order. Old items stay in outgoing until served, so newly arriving items cannot jump ahead.",
      example: `class DeskQueue {
  incoming = [];
  outgoing = [];

  enqueue(ticket) {
    this.incoming.push(ticket);
  }

  dequeue() {
    if (this.outgoing.length === 0) {
      while (this.incoming.length) this.outgoing.push(this.incoming.pop());
    }
    return this.outgoing.pop();
  }
}

const desk = new DeskQueue();
desk.enqueue('A17');
desk.enqueue('B08');
console.log(desk.dequeue());
desk.enqueue('C12');
console.log(desk.dequeue(), desk.dequeue());
console.log(desk.dequeue() === undefined);`,
      expectedOutput: "A17\nB08 C12\ntrue",
      walkthrough: "After two enqueues, incoming contains A17 then B08. The first dequeue transfers both. Outgoing now contains B08 then A17, so its last item is the earliest ticket, A17.\n\nC12 goes into incoming while B08 stays in outgoing. The next dequeue serves B08. The following dequeue transfers C12, then serves it. An empty queue returns undefined.",
      complexity: {"time":"Amortized O(1) per operation. One dequeue can take O(n) during a transfer, but each ticket moves between stacks at most once.","space":"O(n) for the n live tickets across both arrays."},
      pitfalls: ["Transfer only when outgoing is empty so new tickets cannot move ahead of earlier tickets.","For this example, tickets are strings. If your queue accepts undefined as a value, provide a separate way to distinguish an empty dequeue."],
      exercise: "Add a size getter to DeskQueue that reports the total number of waiting tickets. Test that it counts both stacks after you dequeue one ticket and then enqueue another.",
      solutionHint: "Every pending ticket lives in exactly one stack. Add the lengths.",
      solution: `class SizedDeskQueue {
  incoming = [];
  outgoing = [];

  get size() {
    return this.incoming.length + this.outgoing.length;
  }

  enqueue(ticket) {
    this.incoming.push(ticket);
  }

  dequeue() {
    if (this.outgoing.length === 0) {
      while (this.incoming.length) this.outgoing.push(this.incoming.pop());
    }
    return this.outgoing.pop();
  }
}`,
    },
    {
      title: "Recursive depth-first traversal of a tree",
      concept: "Each folder in a tree owns some files and may contain child folders. The total file count of a folder is its own count plus the total of each child. The same rule applies at every node, so recursion expresses it directly.\n\nA call creates a subtotal, descends into one child, and waits for its result. A leaf has no children, so its loop does nothing and returns its own count. The tallest root-to-leaf path determines how many calls can be active at once.",
      example: `function countFiles(folder) {
  let total = folder.ownFiles;
  for (const child of folder.children) {
    total += countFiles(child);
  }
  return total;
}

const root = {
  ownFiles: 2,
  children: [
    { ownFiles: 3, children: [] },
    { ownFiles: 1, children: [{ ownFiles: 4, children: [] }] },
  ],
};
console.log(countFiles(root));`,
      expectedOutput: "10",
      walkthrough: "The root begins at 2. Its first child is a leaf and returns 3, bringing the root subtotal to 5.\n\nThe second child starts at 1 and calls its own child, which returns 4. That branch returns 5. The root adds it and returns 10.",
      complexity: {"time":"O(n) for n folders because each node and each parent-child edge is processed once.","space":"O(h + 1) for tree height h measured in edges, with one call frame per level."},
      pitfalls: ["Count both the current folder and its child totals.","The example assumes a finite, acyclic tree. Cycles need a visited set and very deep trees can exhaust the JavaScript call stack."],
      exercise: "Write folderHeight(folder) to find the longest downward path measured in edges. A leaf has height 0. A node with a leaf child has height 1. Check that adding a grandchild increases the root height to 2.",
      solutionHint: "Start at height zero. For each child, the path through it is one edge plus its own height. Keep the largest.",
      solution: `function folderHeight(folder) {
  let height = 0;
  for (const child of folder.children) {
    height = Math.max(height, 1 + folderHeight(child));
  }
  return height;
}`,
    },
    {
      title: "Graph breadth-first search and shortest routes",
      concept: "A graph can have multiple routes between two locations and cycles that lead back to an earlier location. For an unweighted map, breadth-first search explores locations one hop at a time. It discovers all locations at distance d before exploring locations at distance d + 1.\n\nStore each newly discovered location's predecessor when you put it in the queue. The same map tells you which locations are already discovered. After you reach the destination, follow its predecessors back to the start and reverse the path.",
      example: `function shortestRoute(graph, start, goal) {
  if (!graph.has(start) || !graph.has(goal)) return null;

  const queue = [start];
  const parent = new Map([[start, null]]);
  for (let head = 0; head < queue.length; head++) {
    const place = queue[head];
    if (place === goal) {
      const route = [];
      for (let stop = goal; stop !== null; stop = parent.get(stop)) {
        route.push(stop);
      }
      return route.reverse();
    }
    for (const next of graph.get(place)) {
      if (parent.has(next)) continue;
      parent.set(next, place);
      queue.push(next);
    }
  }
  return null;
}

const campus = new Map([
  ['Gate', ['Cafe', 'Lab']],
  ['Cafe', ['Gate', 'Hall']],
  ['Lab', ['Gate', 'Hall']],
  ['Hall', ['Cafe', 'Lab', 'Library']],
  ['Library', ['Hall']],
]);
console.log(JSON.stringify(shortestRoute(campus, 'Gate', 'Library')));`,
      expectedOutput: "[\"Gate\",\"Cafe\",\"Hall\",\"Library\"]",
      walkthrough: "From Gate, enqueue Cafe and Lab at distance 1. Visiting Cafe discovers Hall at distance 2. Visiting Lab sees that Hall already has a predecessor, so it leaves the queue and parent map unchanged.\n\nHall discovers Library at distance 3. The predecessor chain is Library ← Hall ← Cafe ← Gate. Reverse it to get a route with three edges. A different adjacency order can select a different route with the same length.",
      complexity: {"time":"O(V + E) with an adjacency list and usual constant-time map operations, for V vertices and E edges. An undirected edge is scanned from both ends.","space":"O(V) for the queue, predecessor map and reconstructed route."},
      pitfalls: ["Mark a location discovered when you enqueue it. Waiting until dequeue can enqueue duplicates and complicate reconstruction.","BFS minimizes hop count. Use an algorithm for weighted shortest paths when edges have different travel costs.","Represent every vertex with an adjacency list, including vertices with no neighbors. Use strings for vertex names because null marks the start of the predecessor chain."],
      exercise: "Extend shortestRoute to skip any location in a blocked set. Write three checks for a campus route planner. Verify an alternate route when Cafe is closed, null when both Cafe and Lab are closed, and [Gate] when start and goal are the same open location.",
      solutionHint: "Reject blocked starts and goals before searching. Skip a blocked neighbor before setting its predecessor or enqueueing it.",
      solution: `function openRoute(graph, start, goal, blocked) {
  if (!graph.has(start) || !graph.has(goal) || blocked.has(start) || blocked.has(goal)) {
    return null;
  }

  const queue = [start];
  const parent = new Map([[start, null]]);
  for (let head = 0; head < queue.length; head++) {
    const place = queue[head];
    if (place === goal) {
      const route = [];
      for (let stop = goal; stop !== null; stop = parent.get(stop)) {
        route.push(stop);
      }
      return route.reverse();
    }
    for (const next of graph.get(place)) {
      if (blocked.has(next) || parent.has(next)) continue;
      parent.set(next, place);
      queue.push(next);
    }
  }
  return null;
}`,
    },
  ],
  quiz: [
    {
      question: "How many elements can firstOpenSlot check in the worst case?",
      options: ["At most one","All n elements","At most half the array","Always zero"],
      correct: 1,
      explanation: "A last-position match or an array with no open slots reaches every position.",
    },
    {
      question: "While counting badge scans, what should the first scan of a new badge use as its previous count?",
      options: ["1","The total number of scans","The number of keys in the map","0"],
      correct: 3,
      explanation: "A missing key has no previous scans. Start at zero, then add one.",
    },
    {
      question: "How do you update a two-item window when it moves right by one index?",
      options: ["Subtract the outgoing item and add the incoming item","Add the outgoing and incoming items","Reset the sum to zero","Remove both items"],
      correct: 0,
      explanation: "The overlapping item stays in the sum. Only the leaving and entering values change.",
    },
    {
      question: "What does lowerBound([12, 19, 19, 37], 19) return?",
      options: ["0","2","1","4"],
      correct: 2,
      explanation: "Index 1 is the first position whose value is at least 19.",
    },
    {
      question: "Why does stable insertion sort shift only strictly larger priorities?",
      options: ["It skips the first job","It keeps equal-priority jobs in arrival order","It makes every input O(1)","It sorts the copied array in descending order"],
      correct: 1,
      explanation: "A later equal-priority job is inserted behind earlier jobs with that priority.",
    },
    {
      question: "Why is ([)] invalid?",
      options: ["It has too few opening brackets","It contains two kinds of brackets","The first closing bracket matches the oldest opening bracket","The first closing bracket fails to match the most recent opening bracket"],
      correct: 3,
      explanation: "When ) arrives, the current opening bracket on top of the stack is [.",
    },
    {
      question: "When should a two-stack queue transfer tickets to its outgoing stack?",
      options: ["Whenever a ticket arrives","Only when a dequeue finds outgoing empty","Before reading size","After every dequeue"],
      correct: 1,
      explanation: "Draining outgoing first preserves the priority of the tickets that arrived before incoming tickets.",
    },
    {
      question: "What does countFiles return immediately for a leaf?",
      options: ["Its own file count","The height of the tree","The root's subtotal","Zero for every leaf"],
      correct: 0,
      explanation: "A leaf has no child totals, so the function returns the subtotal initialized from its own files.",
    },
    {
      question: "What quantity does breadth-first search minimize in this graph?",
      options: ["Total distance in meters","The number of vertices in the entire graph","The number of edges in the route","The alphabetical order of the end locations"],
      correct: 2,
      explanation: "The queue expands complete hop layers, so first discovery gives the fewest edges from the start.",
    },
  ],
};

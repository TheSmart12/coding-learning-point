import type { LearningCourse } from './career-courses';

const arrayPatterns: LearningCourse = {
  id: "dsa-arrays-strings-sorting",
  title: "Array, String and Sorting Patterns in JavaScript",
  track: "FULLSTACK",
  level: "Intermediate",
  why: "Use comparisons, precomputed totals and divide-and-conquer to replace repeated scans. Run each standalone example in Node.js.",
  prerequisite: {
    label: "JavaScript DSA fundamentals",
    href: "/learning/dsa-javascript",
  },
  source: "https://algs4.cs.princeton.edu/20sorting/",
  jobPrep: false,
  outcomes: [
    "Explain what each pointer position rules out in string and array problems.",
    "Build prefix sums for repeated interval and rectangular region queries.",
    "Trace merge sort and three-way quicksort and explain their memory and stability trade-offs.",
  ],
  lessons: [
    {
      title: "Two pointers for mirrored strings",
      concept: "A palindrome has matching characters at mirrored positions. Place one pointer at each end and compare the pair. Each match confirms two positions and moves the pointers inward. Reaching the center completes the check.\n\nThis lesson uses Unicode code points as elements. NFC normalization makes equivalent spellings such as an accented letter and its decomposed form comparable. Array.from iterates through code points so a symbol such as the telescope emoji stays together.",
      example: `function isMirrored(text) {
  const symbols = Array.from(text.normalize('NFC'));
  let left = 0;
  let right = symbols.length - 1;
  while (left < right) {
    if (symbols[left] !== symbols[right]) return false;
    left++;
    right--;
  }
  return true;
}

console.log(isMirrored('🔭a🔭'));
console.log(isMirrored('atlas'));
console.log(isMirrored('e\\u0301té'));`,
      expectedOutput: "true\nfalse\ntrue",
      walkthrough: "The telescope symbols match on the outside of the first string. Both pointers then meet at a, so the function returns true. In atlas, the first a and last s differ in the first comparison. The last sample starts with e plus a combining accent. NFC makes both outside letters é before comparison.",
      complexity: {
        time: "O(n) to split and scan n normalized code units, plus the cost of normalization.",
        space: "O(n) to keep the normalized code points.",
      },
      pitfalls: [
        "Use the split sequence length for the right boundary. JavaScript string length counts UTF-16 code units.",
        "State the matching rule before coding. This comparison preserves case and checks code points after NFC normalization.",
      ],
      exercise: "Write mirrorMismatch(text) to return the first mismatched pair of code-point indexes after normalization. Return null for a palindrome. With 'atxyzta' the answer is [2, 4].",
      solutionHint: "Return [left, right] as soon as a comparison fails.",
      solution: `function mirrorMismatch(text) {
  const symbols = Array.from(text.normalize('NFC'));
  let left = 0;
  let right = symbols.length - 1;
  while (left < right) {
    if (symbols[left] !== symbols[right]) return [left, right];
    left++;
    right--;
  }
  return null;
}`,
    },
    {
      title: "Two-pointer pairs in sorted arrays",
      concept: "For two prices from a sorted array, the smallest and largest remaining prices define a useful first pair. If their sum is below the target, the smallest price paired with anything else in the remaining range also falls below the target. Advancing the left pointer discards it safely. A sum above the target lets you discard the largest price by the same reasoning.\n\nUse index positions when duplicates can represent distinct items. Two equal prices may form a valid pair if they have different indexes.",
      example: `function pairAtBudget(prices, budget) {
  let left = 0;
  let right = prices.length - 1;
  while (left < right) {
    const total = prices[left] + prices[right];
    if (total === budget) return [left, right];
    if (total < budget) left++;
    else right--;
  }
  return null;
}

console.log(JSON.stringify(pairAtBudget([3, 5, 8, 11, 16], 19)));
console.log(JSON.stringify(pairAtBudget([2, 4, 4, 9], 8)));
console.log(JSON.stringify(pairAtBudget([2, 4], 9)));`,
      expectedOutput: "[0,4]\n[1,2]\nnull",
      walkthrough: "In the first list, 3 plus 16 reaches the budget immediately. In the second list, 2 plus 9 is too high, so reduce the right boundary. The next sum is 6, which advances the left pointer and leaves the two distinct prices of 4.",
      complexity: {
        time: "O(n) for an already sorted array. Each step moves one pointer, shrinking the interval.",
        space: "O(1) beyond the returned pair.",
      },
      pitfalls: [
        "Sort a copy first if the input is unsorted, and account for the sorting cost and any index mapping.",
        "Use left < right so the same item is used at most once.",
      ],
      exercise: "Implement countAffordablePairs(prices, budget). Count every pair of positions i < j with sum at most budget. For [2, 4, 4, 9] and 8, the answer is 3.",
      solutionHint: "When prices[left] + prices[right] fits, every index between them also fits with left. Add right − left and advance left.",
      solution: `function countAffordablePairs(prices, budget) {
  let left = 0;
  let right = prices.length - 1;
  let count = 0;
  while (left < right) {
    if (prices[left] + prices[right] <= budget) {
      count += right - left;
      left++;
    } else {
      right--;
    }
  }
  return count;
}`,
    },
    {
      title: "Prefix sums for repeated range totals",
      concept: "A prefix total records how much appears before a given position. Set prefix[0] to zero and place the total of the first k values at prefix[k]. Any interval from start through end minus one then sums to prefix[end] − prefix[start]. This half-open convention makes empty ranges sum to zero and lets adjacent ranges share one boundary.\n\nPrecomputing the totals pays off when many queries read the same values. A later change to an input entry would affect every stored total after that entry.",
      example: `function buildTotals(values) {
  const prefix = [0];
  for (const value of values) {
    prefix.push(prefix[prefix.length - 1] + value);
  }
  return (start, end) => prefix[end] - prefix[start];
}

const hoursBetween = buildTotals([5, 0, 9, 4, 7]);
console.log(hoursBetween(1, 4));
console.log(hoursBetween(2, 2));
console.log(hoursBetween(0, 5));`,
      expectedOutput: "13\n0\n25",
      walkthrough: "The resulting array is [0, 5, 5, 14, 18, 25]. From index 1 up to index 4, subtract the total before index 1 from the total before index 4. That gives 18 − 5 = 13.",
      complexity: {
        time: "O(n) preprocessing and O(1) per query.",
        space: "O(n) for the cumulative array.",
      },
      pitfalls: [
        "An inclusive end index needs one added before querying a half-open prefix array.",
        "Validate the query at API boundaries. Out-of-range indexes can produce undefined and then NaN.",
      ],
      exercise: "Build makeRangeTotal(values) and throw a RangeError for a non-integer boundary, a negative start, reversed bounds or an end beyond length. Verify that [8, -3, 6] queried over [1, 3) returns 3.",
      solutionHint: "Capture source length before building the query function. Check the bounds before subtracting.",
      solution: `function makeRangeTotal(values) {
  const prefix = [0];
  for (const value of values) prefix.push(prefix[prefix.length - 1] + value);
  const length = values.length;
  return (start, end) => {
    if (!Number.isInteger(start) || !Number.isInteger(end) ||
        start < 0 || start > end || end > length) {
      throw new RangeError('Invalid range.');
    }
    return prefix[end] - prefix[start];
  };
}`,
    },
    {
      title: "Matrix region totals with 2D prefix sums",
      concept: "A 2D prefix table stores totals strictly above a row boundary and to the left of a column boundary. To build each entry, add the prefix blocks above and to the left, subtract their shared corner once, and include the current cell.\n\nTo isolate a rectangle, start with the total down to its bottom-right boundary. Subtract the extra strip above and the extra strip to the left. Add their shared upper-left area back once. This counting rule is called inclusion-exclusion.",
      example: `function regionTotals(grid) {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const prefix = Array.from({ length: height + 1 }, () => Array(width + 1).fill(0));
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      prefix[row + 1][col + 1] = grid[row][col] + prefix[row][col + 1] +
        prefix[row + 1][col] - prefix[row][col];
    }
  }
  return (top, left, bottom, right) =>
    prefix[bottom][right] - prefix[top][right] -
    prefix[bottom][left] + prefix[top][left];
}

const passesBetween = regionTotals([[3, 6, 2], [1, 8, 4], [0, 5, 7]]);
console.log(passesBetween(1, 1, 3, 3));
console.log(passesBetween(0, 0, 3, 3));`,
      expectedOutput: "24\n36",
      walkthrough: "The bottom-right square contains 8, 4, 5 and 7. For the whole grid the prefix total is 36. Subtract 11 from the top row and 4 from the first column, then add 3 from their shared corner. The region total is 24.",
      complexity: {
        time: "O((rows + 1) × (cols + 1)) preprocessing and O(1) per query.",
        space: "O((rows + 1) × (cols + 1)) for the padded table.",
      },
      pitfalls: [
        "The grid is rectangular and the coordinates are half-open and within bounds in these examples.",
        "Allocate each prefix row independently. Filling an array with one shared row aliases every row.",
      ],
      exercise: "Implement regionAverages(grid), which returns a rectangle query for a rectangular grid. Return null for an empty region. For the bottom-right square in the example, return 6.",
      solutionHint: "Divide the rectangle sum by (bottom − top) × (right − left). Handle a zero result for that area calculation before dividing.",
      solution: `function regionAverages(grid) {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const prefix = Array.from({ length: height + 1 }, () => Array(width + 1).fill(0));
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      prefix[row + 1][col + 1] = grid[row][col] + prefix[row][col + 1] +
        prefix[row + 1][col] - prefix[row][col];
    }
  }
  return (top, left, bottom, right) => {
    const area = (bottom - top) * (right - left);
    if (area === 0) return null;
    const sum = prefix[bottom][right] - prefix[top][right] -
      prefix[bottom][left] + prefix[top][left];
    return sum / area;
  };
}`,
    },
    {
      title: "Stable merge sort and merging ordered streams",
      concept: "Merge sort divides a collection into halves until each half is trivially ordered. Merge each pair by comparing their front items, moving the earlier one to the output and advancing its pointer. Once a half runs out, append the rest of the other half.\n\nThe comparison rule controls stability. Selecting the left entry when keys tie keeps older entries before newer entries when they were originally in that order.",
      example: `function sortArrivals(items) {
  if (items.length < 2) return items.slice();
  const mid = Math.floor(items.length / 2);
  const left = sortArrivals(items.slice(0, mid));
  const right = sortArrivals(items.slice(mid));
  const merged = [];
  let a = 0;
  let b = 0;
  while (a < left.length && b < right.length) {
    if (left[a].minute <= right[b].minute) merged.push(left[a++]);
    else merged.push(right[b++]);
  }
  return merged.concat(left.slice(a), right.slice(b));
}

const arrivals = [
  { id: 'lotus', minute: 7 },
  { id: 'maple', minute: 3 },
  { id: 'cedar', minute: 7 },
  { id: 'orchid', minute: 2 },
];
console.log(sortArrivals(arrivals).map(item => item.id).join(' '));`,
      expectedOutput: "orchid maple lotus cedar",
      walkthrough: "The sorted halves are maple/lotus and orchid/cedar. Merging takes orchid, then maple. At minute 7 the comparator takes lotus first because it came from the left. Cedar is appended after it, preserving their arrival order.",
      complexity: {
        time: "O(n log n). Each level merges O(n) entries across O(log n) levels.",
        space: "O(n) peak auxiliary array space plus O(log n) call stack.",
      },
      pitfalls: [
        "Keep the pointer into each half separate. A record consumed from one half leaves the other pointer unchanged.",
        "Use the left item on equal sort keys when stability matters.",
      ],
      exercise: "Implement mergeUnique(a, b) for two sorted arrays of integers, returning the ordered union. For [1, 1, 6] and [1, 4, 6, 7], return [1, 4, 6, 7].",
      solutionHint: "Merge in ascending order. Only push a chosen value when it differs from the last emitted value.",
      solution: `function mergeUnique(a, b) {
  const merged = [];
  let left = 0;
  let right = 0;
  while (left < a.length || right < b.length) {
    const takeLeft = right === b.length ||
      (left < a.length && a[left] <= b[right]);
    const next = takeLeft ? a[left++] : b[right++];
    if (merged.length === 0 || merged[merged.length - 1] !== next) {
      merged.push(next);
    }
  }
  return merged;
}`,
    },
    {
      title: "Three-way quicksort for repeated values",
      concept: "Three-way partitioning keeps the values below a pivot, equal to it, and above it in adjacent regions. Move a scan pointer through the unknown middle. A smaller value extends the lower region. A larger value swaps with the end of the unknown region so that position needs another inspection. Equal values stay together in the middle.\n\nOnce the partition finishes, every copy of the pivot is in its final block. Recurse on the lower and higher regions only.",
      example: `function quicksort(values, low = 0, high = values.length - 1) {
  if (low >= high) return values;
  const pivot = values[low + Math.floor((high - low) / 2)];
  let less = low;
  let scan = low;
  let greater = high;
  while (scan <= greater) {
    if (values[scan] < pivot) {
      [values[less], values[scan]] = [values[scan], values[less]];
      less++;
      scan++;
    } else if (values[scan] > pivot) {
      [values[scan], values[greater]] = [values[greater], values[scan]];
      greater--;
    } else {
      scan++;
    }
  }
  quicksort(values, low, less - 1);
  quicksort(values, greater + 1, high);
  return values;
}

console.log(JSON.stringify(quicksort([6, 2, 4, 4, 7, 4, 1])));
console.log(JSON.stringify(quicksort([3, 3, 3])));`,
      expectedOutput: "[1,2,4,4,4,6,7]\n[3,3,3]",
      walkthrough: "The first pivot is 4. Since 6 is larger, swap it with 1 at the far end. Inspect the swapped-in 1 and extend the lower region. Values 2 and 1 finish in the lower side, three 4s finish in the middle, and 6 and 7 finish in the higher side. Only the outer regions need another call.",
      complexity: {
        time: "O(n log n) with balanced partitions and O(n²) in the worst case. All equal values need a single O(n) partition.",
        space: "O(log n) stack with balanced partitions and O(n) in the worst case. The data array is sorted in place.",
      },
      pitfalls: [
        "Keep scan unchanged after swapping from the high end. Inspect the value that just entered the unknown position.",
        "The middle-position pivot is deterministic. It does not guarantee balanced split sizes. In-place swaps can change the relative order of equal records.",
      ],
      exercise: "Write splitByPivot(values, pivot), returning three arrays ordered by category. Preserve input order within each category. Verify that [6, 2, 4, 4, 1] with pivot 4 produces [[2, 1], [4, 4], [6]].",
      solutionHint: "Scan once and append to the correct output array after each comparison.",
      solution: `function splitByPivot(values, pivot) {
  const lower = [];
  const equal = [];
  const higher = [];
  for (const value of values) {
    if (value < pivot) lower.push(value);
    else if (value > pivot) higher.push(value);
    else equal.push(value);
  }
  return [lower, equal, higher];
}`,
    },
  ],
  quiz: [
    {
      question: "What does a successful mirrored-pair comparison allow you to do?",
      options: [
        "Discard the rest of the string",
        "Move both pointers inward",
        "Compare only the last code point",
        "Sort both halves",
      ],
      correct: 1,
      explanation: "The pair settles the mirror relationship at those two positions, leaving the interior to check.",
    },
    {
      question: "If the smallest plus the largest remaining price is below a target, which index can you discard?",
      options: [
        "The largest",
        "Both",
        "The smallest",
        "Neither",
      ],
      correct: 2,
      explanation: "Pairing the smallest with any price below the largest cannot increase the sum to the target.",
    },
    {
      question: "For prefix totals P, what returns the total of [start, end)?",
      options: [
        "P[end] + P[start]",
        "P[end - 1] - P[start]",
        "P[start] - P[end]",
        "P[end] - P[start]",
      ],
      correct: 3,
      explanation: "Both prefixes exclude their boundary. Subtraction removes precisely the values before start.",
    },
    {
      question: "Why does a 2D range query add the upper-left corner back once?",
      options: [
        "The strip subtractions removed it twice",
        "It is part of every selected rectangle",
        "One row always contains zero",
        "A prefix table stores averages",
      ],
      correct: 0,
      explanation: "The top and left subtractions overlap above and to the left of the selected rectangle.",
    },
    {
      question: "Which merge decision preserves the original order of equal keys?",
      options: [
        "Alternate on ties",
        "Always take the right item on a tie",
        "Take the left item on a tie",
        "Discard the duplicate",
      ],
      correct: 2,
      explanation: "The entries from the left half were earlier in the input, so emitting them first preserves order.",
    },
    {
      question: "Which region can three-way quicksort skip after a partition?",
      options: [
        "The lower region",
        "The pivot-equal region",
        "The higher region",
        "The first half",
      ],
      correct: 1,
      explanation: "The pivot-equal region is already in its final range between smaller and larger entries.",
    },
  ],
};

const dataStructures: LearningCourse = {
  id: "dsa-data-structures",
  title: "Linked Lists, Trees, Heaps and Tries in JavaScript",
  track: "FULLSTACK",
  level: "Intermediate to advanced",
  why: "Choose structures for changing priorities, ordered lookups, prefix matching and dynamic totals. Run each standalone example in Node.js.",
  prerequisite: {
    label: "JavaScript DSA fundamentals",
    href: "/learning/dsa-javascript",
  },
  source: "https://algs4.cs.princeton.edu/lectures/",
  jobPrep: false,
  outcomes: [
    "Update linked nodes in place while retaining the next link.",
    "Trace floor, minimum-priority and string-prefix queries through the right structure.",
    "Explain how a Fenwick tree trades preprocessing space for fast updates and range queries.",
  ],
  lessons: [
    {
      title: "Singly linked lists and link reversal",
      concept: "A linked list stores a value and a reference to the next node. Traversal follows references from the head. Reversal flips each link and makes the old tail the new head.\n\nKeep three references during reversal. The previous node heads the reversed part, the current node is about to move, and the saved next node gives access to the remaining suffix.",
      example: `function reverseList(head) {
  let previous = null;
  let current = head;
  while (current) {
    const remaining = current.next;
    current.next = previous;
    previous = current;
    current = remaining;
  }
  return previous;
}

const queue = {
  name: 'plan',
  next: { name: 'review', next: { name: 'ship', next: null } },
};
const result = [];
for (let task = reverseList(queue); task; task = task.next) {
  result.push(task.name);
}
console.log(result.join(' → '));`,
      expectedOutput: "ship → review → plan",
      walkthrough: "Save the link from plan to review. Point plan to null and advance to review. Then point review back to plan and advance to ship. After ship links to review, the original next reference is null and ship heads the reversed list.",
      complexity: {
        time: "O(n) for n nodes in an acyclic list.",
        space: "O(1) for reversal. The sample collects O(n) output names to print the result.",
      },
      pitfalls: [
        "Save the next reference before you overwrite it. The remaining nodes may otherwise become unreachable.",
        "Reversal changes the links on the original nodes. Exchange the caller's head for the returned head.",
      ],
      exercise: "Use a slow and fast pointer to implement hasCycle(head). Return true for a list where a node links back into the chain. Verify that a one-node list with next set to null returns false and that a self-linked node returns true.",
      solutionHint: "Move slow one step and fast two. Inside a cycle the faster pointer gains one position per iteration, so they eventually meet. Terminate when fast reaches the end.",
      solution: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
    },
    {
      title: "Binary search trees and nearest keys",
      concept: "At each binary search tree node, keys in the left subtree are smaller and keys in the right subtree are larger. This lesson uses distinct numeric keys. The order lets a search discard a subtree without visiting it.\n\nTo find the floor of a target, remember the best key at or below it. A qualifying current node can improve the answer, so save its key and look right for a larger candidate. If it is above the target, go left.",
      example: `function floorKey(root, target) {
  let answer = null;
  let node = root;
  while (node) {
    if (node.key <= target) {
      answer = node.key;
      node = node.right;
    } else {
      node = node.left;
    }
  }
  return answer;
}

const bins = {
  key: 35,
  left: { key: 19, right: { key: 28 } },
  right: { key: 56, left: { key: 49 } },
};
console.log(floorKey(bins, 51));
console.log(floorKey(bins, 19));
console.log(floorKey(bins, 10));`,
      expectedOutput: "49\n19\nnull",
      walkthrough: "For target 51, key 35 is the first candidate. Key 56 is too large, so search its left child. Key 49 qualifies and improves the candidate. The next child is missing, so return 49.",
      complexity: {
        time: "O(h + 1) for a tree of height h measured in edges. A balanced tree has logarithmic height. A chain of n nodes has height n − 1.",
        space: "O(1) for a pointer and the current candidate.",
      },
      pitfalls: [
        "Store the most recent qualifying key as you descend, even when that node has a child.",
        "Choose a consistent policy for duplicates before building a search tree.",
      ],
      exercise: "Write ceilingKey(root, target) to return the smallest key at or above the target, or null if there is no candidate. For the sample tree, target 50 returns 56 and target 57 returns null.",
      solutionHint: "A qualifying current node becomes a candidate. Continue left to look for a smaller key that still qualifies.",
      solution: `function ceilingKey(root, target) {
  let answer = null;
  let node = root;
  while (node) {
    if (node.key >= target) {
      answer = node.key;
      node = node.left;
    } else {
      node = node.right;
    }
  }
  return answer;
}`,
    },
    {
      title: "Binary min-heaps and priority queues",
      concept: "A min-heap stores a complete binary tree in an array. Every parent is at most as large as its children, which places the minimum at index zero. For a zero-based array, the children of index i are 2i + 1 and 2i + 2.\n\nAdding an entry at the end preserves the shape of the tree. Swap it upward while its parent is larger. Removing the minimum leaves a gap at the root. Put the previous last entry there and swap it downward with the smaller child until heap order returns.",
      example: `class MinHeap {
  items = [];

  add(value) {
    const items = this.items;
    items.push(value);
    let child = items.length - 1;
    while (child > 0) {
      const parent = Math.floor((child - 1) / 2);
      if (items[parent] <= items[child]) break;
      [items[parent], items[child]] = [items[child], items[parent]];
      child = parent;
    }
  }

  removeMin() {
    const items = this.items;
    if (!items.length) return null;
    const smallest = items[0];
    const last = items.pop();
    if (!items.length) return smallest;
    items[0] = last;
    let parent = 0;
    while (2 * parent + 1 < items.length) {
      const left = 2 * parent + 1;
      const right = left + 1;
      const child = right < items.length && items[right] < items[left] ? right : left;
      if (items[parent] <= items[child]) break;
      [items[parent], items[child]] = [items[child], items[parent]];
      parent = child;
    }
    return smallest;
  }
}

const waitMinutes = new MinHeap();
for (const minutes of [17, 5, 13, 8]) waitMinutes.add(minutes);
console.log(waitMinutes.removeMin());
console.log(waitMinutes.removeMin());
console.log(waitMinutes.removeMin());`,
      expectedOutput: "5\n8\n13",
      walkthrough: "Adding 5 sends it above 17. Adding 13 leaves it below 5. Adding 8 swaps it above 17. Removing 5 brings 17 to the root. Of its children 8 and 13, 8 is smaller, so swap 8 upward before the next removal.",
      complexity: {
        time: "O(log n) per insertion or minimum removal for n entries, using dynamic-array amortized append.",
        space: "O(n) for the heap, plus O(1) auxiliary space per operation.",
      },
      pitfalls: [
        "Compare against the smaller existing child during downward repair.",
        "Heap order constrains parents and children. Sibling order and the complete array order can differ from sorted order.",
      ],
      exercise: "Write isMinHeap(values) to check whether an array already satisfies min-heap order. Confirm that [2, 9, 3, 11, 10] is valid and [2, 9, 3, 8] is invalid.",
      solutionHint: "For each non-root index, compute its parent and check the pair.",
      solution: `function isMinHeap(values) {
  for (let child = 1; child < values.length; child++) {
    const parent = Math.floor((child - 1) / 2);
    if (values[parent] > values[child]) return false;
  }
  return true;
}`,
    },
    {
      title: "Tries for prefix matching",
      concept: "A trie stores a string as a path of symbols from the root. Strings that begin with the same symbols share those path nodes. Each node can record whether a full stored string ends there.\n\nLooking up a prefix succeeds when its path exists. Exact matching also checks the terminal flag at the last node. The shared path ca can exist before ca itself appears in the catalogue.",
      example: `function makeNode() {
  return { children: new Map(), terminal: false };
}

function addWord(root, word) {
  let current = root;
  for (const symbol of word) {
    if (!current.children.has(symbol)) current.children.set(symbol, makeNode());
    current = current.children.get(symbol);
  }
  current.terminal = true;
}

function follow(root, word) {
  let current = root;
  for (const symbol of word) {
    current = current.children.get(symbol);
    if (!current) return null;
  }
  return current;
}

const catalogue = makeNode();
for (const word of ['cable', 'cab', 'card', 'bolt']) addWord(catalogue, word);
console.log(follow(catalogue, 'cab')?.terminal ?? false);
console.log(follow(catalogue, 'ca')?.terminal ?? false);
console.log(Boolean(follow(catalogue, 'ca')));`,
      expectedOutput: "true\nfalse\ntrue",
      walkthrough: "Adding cable creates the path c → a → b → l → e and marks e terminal. Adding cab reuses the existing path and marks b terminal too. Looking up ca reaches a valid shared node. Its terminal flag is false because no entry ends there.",
      complexity: {
        time: "O(k) to insert or look up k code points under expected constant-time map lookups.",
        space: "Up to O(total code points in inserted strings). Shared paths reduce the number of nodes.",
      },
      pitfalls: [
        "Preserve the terminal flag on interior nodes. A string can also be a prefix of a longer string.",
        "Apply the same case and normalization policy during insertion and lookup when the catalogue calls for those rules.",
      ],
      exercise: "Implement makeMatcher(words), returning a function that counts the distinct stored strings with a requested prefix. For ['cable', 'cab', 'card', 'bolt', 'cab'], confirm that 'ca' returns 3, 'cab' returns 2 and 'z' returns 0.",
      solutionHint: "Track the number of distinct strings passing through each node. Check the terminal flag before changing counts so duplicate input words remain one entry.",
      solution: `function makeMatcher(words) {
  function node() {
    return { children: new Map(), terminal: false, count: 0 };
  }

  const root = node();
  for (const word of words) {
    let current = root;
    const path = [root];
    for (const symbol of word) {
      if (!current.children.has(symbol)) current.children.set(symbol, node());
      current = current.children.get(symbol);
      path.push(current);
    }
    if (current.terminal) continue;
    current.terminal = true;
    for (const entry of path) entry.count++;
  }

  return prefix => {
    let current = root;
    for (const symbol of prefix) {
      current = current.children.get(symbol);
      if (!current) return 0;
    }
    return current.count;
  };
}`,
    },
    {
      title: "Fenwick trees for changing range totals",
      concept: "A Fenwick tree stores partial sums in one-based positions. Position i covers the block of i & -i entries that ends at i. These power-of-two blocks form a partition of any prefix when you traverse backward by subtracting i & -i.\n\nA change affects the stored blocks that contain its position. Starting at the changed position, repeatedly add i & -i to reach the next containing block. The sample accepts zero-based update positions and half-open prefix boundaries.",
      example: `class Fenwick {
  constructor(size) {
    if (!Number.isInteger(size) || size < 0 || size > 0x7fffffff) throw new RangeError();
    this.totals = Array(size + 1).fill(0);
  }

  add(index, delta) {
    if (!Number.isInteger(index) || index < 0 || index >= this.totals.length - 1) {
      throw new RangeError('Invalid update index.');
    }
    for (let i = index + 1; i < this.totals.length; i += i & -i) {
      this.totals[i] += delta;
    }
  }

  prefix(end) {
    if (!Number.isInteger(end) || end < 0 || end >= this.totals.length) {
      throw new RangeError('Invalid prefix boundary.');
    }
    let result = 0;
    for (let i = end; i > 0; i -= i & -i) result += this.totals[i];
    return result;
  }
}

const cartons = new Fenwick(5);
[2, 4, 0, 7, 3].forEach((value, index) => cartons.add(index, value));
console.log(cartons.prefix(4));
cartons.add(2, 6);
console.log(cartons.prefix(5) - cartons.prefix(1));`,
      expectedOutput: "13\n20",
      walkthrough: "The first four bins contain 2 + 4 + 0 + 7 = 13. A delivery adds six to the third bin. Updating zero-based position 2 touches internal blocks 3 and 4. The range from index 1 to the end now contains 4 + 6 + 7 + 3 = 20.",
      complexity: {
        time: "O(log(n + 1)) per update or prefix query, O(n log(n + 1)) to load n initial values by repeated updates.",
        space: "O(n) for the partial-sum array and O(1) auxiliary space per operation.",
      },
      pitfalls: [
        "Convert update indexes to one-based form. The lowest set bit of zero is zero, so an update starting there cannot advance.",
        "JavaScript bitwise operators use 32-bit integers. The example validates the array size within the positive signed range.",
      ],
      exercise: "Build a function makeRangeCounter(size) with add(index, delta) and sum(start, end) methods. Verify that overlapping updates change ranges by the right amount, an empty range returns zero and reversed ranges throw a RangeError.",
      solutionHint: "Subtract prefix(start) from prefix(end) after checking the half-open range boundaries.",
      solution: `function makeRangeCounter(size) {
  if (!Number.isInteger(size) || size < 0 || size > 0x7fffffff) throw new RangeError();
  const totals = Array(size + 1).fill(0);

  function prefix(end) {
    let result = 0;
    for (let i = end; i > 0; i -= i & -i) result += totals[i];
    return result;
  }

  return {
    add(index, delta) {
      if (!Number.isInteger(index) || index < 0 || index >= size) throw new RangeError();
      for (let i = index + 1; i <= size; i += i & -i) totals[i] += delta;
    },
    sum(start, end) {
      if (!Number.isInteger(start) || !Number.isInteger(end) ||
          start < 0 || start > end || end > size) throw new RangeError();
      return prefix(end) - prefix(start);
    },
  };
}`,
    },
  ],
  quiz: [
    {
      question: "What needs saving before changing current.next during reversal?",
      options: [
        "The last node in the whole list",
        "The next original node",
        "The number of nodes",
        "The head again",
      ],
      correct: 1,
      explanation: "The saved next reference keeps the unreversed suffix reachable after the link is flipped.",
    },
    {
      question: "To find the floor of 51, you visit key 56. Which direction can contain the result?",
      options: [
        "Right",
        "Either",
        "Left",
        "Neither",
      ],
      correct: 2,
      explanation: "Key 56 and everything in its right subtree exceed 51.",
    },
    {
      question: "Which child should a min-heap use when swapping down?",
      options: [
        "The earlier child inserted",
        "The left child every time",
        "The larger child",
        "The smaller existing child",
      ],
      correct: 3,
      explanation: "Raising the smaller child keeps the parent at most as large as both children.",
    },
    {
      question: "What distinguishes an exact trie match from a prefix?",
      options: [
        "The last node's terminal flag",
        "Its depth",
        "A zero child count",
        "A single root child",
      ],
      correct: 0,
      explanation: "The terminal flag confirms that a complete stored string ends at the selected node.",
    },
    {
      question: "Which query pair gives a sum over the half-open range [2, 6)?",
      options: [
        "prefix(2) − prefix(6)",
        "prefix(7) − prefix(2)",
        "prefix(6) − prefix(2)",
        "prefix(6) + prefix(2)",
      ],
      correct: 2,
      explanation: "Subtract the first two items from the first six items.",
    },
  ],
};

const algorithmDesign: LearningCourse = {
  id: "dsa-graphs-algorithm-design",
  title: "Graphs, Greedy Algorithms and Dynamic Programming in JavaScript",
  track: "FULLSTACK",
  level: "Intermediate to advanced",
  why: "Model routes and dependencies, then decide whether a graph traversal, a provable greedy choice or a table of subproblems fits the task. Run each standalone example in Node.js.",
  prerequisite: {
    label: "JavaScript DSA fundamentals and unweighted graphs",
    href: "/learning/dsa-javascript#module-9",
  },
  source: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/",
  jobPrep: false,
  outcomes: [
    "Use an explicit stack to find connected components without recursive calls.",
    "Order dependencies and calculate route costs with the right graph invariants.",
    "Explain a greedy exchange and derive a dynamic programming recurrence from a subproblem.",
  ],
  lessons: [
    {
      title: "Depth-first search and connected components",
      concept: "A connected component is a set of vertices that can reach one another in an undirected graph. Start with a vertex, visit everything reachable from it, and start again at the next unvisited vertex. Each search finds a different component.\n\nAn explicit stack controls depth-first search. Push each undiscovered neighbor and mark it seen at the same time. Marking before the next pop keeps a vertex from joining the pending stack twice in a cycle.",
      example: `function componentSizes(graph) {
  const seen = new Set();
  const sizes = [];
  for (const start of graph.keys()) {
    if (seen.has(start)) continue;
    const pending = [start];
    seen.add(start);
    let size = 0;
    while (pending.length) {
      const node = pending.pop();
      size++;
      for (const neighbor of graph.get(node)) {
        if (seen.has(neighbor)) continue;
        seen.add(neighbor);
        pending.push(neighbor);
      }
    }
    sizes.push(size);
  }
  return sizes;
}

const trails = new Map([
  ['oak', ['pine']],
  ['pine', ['oak', 'elm']],
  ['elm', ['pine']],
  ['bay', ['shore']],
  ['shore', ['bay']],
  ['hill', []],
]);
console.log(JSON.stringify(componentSizes(trails)));`,
      expectedOutput: "[3,2,1]",
      walkthrough: "Starting at oak reaches pine and then elm. Elm points back to pine, which is already seen. The next unvisited start is bay and its search reaches shore. Hill is present in the graph with an empty neighbor list, so it forms its own single-vertex component.",
      complexity: {
        time: "O(V + E) for V vertices and E undirected edges with expected constant-time map and set operations. Each undirected edge is inspected from both endpoints.",
        space: "O(V) for the stack, visited set and output sizes, beyond the input graph.",
      },
      pitfalls: [
        "Create an adjacency list for every vertex, including isolated vertices. Include both directions of each undirected edge.",
        "Mark each vertex when pushing it onto the stack. A later duplicate path can then skip it immediately.",
      ],
      exercise: "Implement largestComponent(graph), returning the size of the largest connected component and zero for an empty graph. Check that a three-vertex cycle and two isolated vertices give 3.",
      solutionHint: "Maintain a size while traversing each unseen start. Keep the maximum across traversals.",
      solution: `function largestComponent(graph) {
  const seen = new Set();
  let largest = 0;
  for (const start of graph.keys()) {
    if (seen.has(start)) continue;
    let size = 0;
    const pending = [start];
    seen.add(start);
    while (pending.length) {
      const node = pending.pop();
      size++;
      for (const neighbor of graph.get(node)) {
        if (seen.has(neighbor)) continue;
        seen.add(neighbor);
        pending.push(neighbor);
      }
    }
    largest = Math.max(largest, size);
  }
  return largest;
}`,
    },
    {
      title: "Topological sorting for dependent tasks",
      concept: "A directed edge from a prerequisite to a dependent task records the required order. Each vertex's in-degree counts its incoming edges. Process a task when its in-degree falls to zero, then remove its outgoing edges from the remaining counts. This is Kahn's algorithm for topological sorting.\n\nA complete traversal outputs every task. If work remains after the ready queue drains, a cycle prevents some tasks from ever reaching zero incoming prerequisites.",
      example: `function orderTasks(tasks, dependencies) {
  const next = new Map(tasks.map(task => [task, []]));
  const incoming = new Map(tasks.map(task => [task, 0]));
  for (const [before, after] of dependencies) {
    next.get(before).push(after);
    incoming.set(after, incoming.get(after) + 1);
  }

  const ready = tasks.filter(task => incoming.get(task) === 0);
  for (let head = 0; head < ready.length; head++) {
    for (const dependent of next.get(ready[head])) {
      const remaining = incoming.get(dependent) - 1;
      incoming.set(dependent, remaining);
      if (remaining === 0) ready.push(dependent);
    }
  }
  return ready.length === tasks.length ? ready : null;
}

const workshop = ['sketch', 'measure', 'build', 'paint'];
console.log(JSON.stringify(orderTasks(workshop, [
  ['sketch', 'build'], ['measure', 'build'], ['build', 'paint'],
])));
console.log(JSON.stringify(orderTasks(['mix', 'heat'], [['mix', 'heat'], ['heat', 'mix']])));`,
      expectedOutput: "[\"sketch\",\"measure\",\"build\",\"paint\"]\nnull",
      walkthrough: "Build starts with two prerequisites. Sketch and measure enter the ready queue first. Sketch reduces build's count to one. Measure reduces it to zero and adds build to the queue. Build then unlocks paint. In the second graph, both tasks start with an incoming edge and neither becomes ready.",
      complexity: {
        time: "O(V + E) with expected constant-time map operations. Each task and dependency is processed once.",
        space: "O(V + E) for adjacency lists, pending in-degree counts and the output queue.",
      },
      pitfalls: [
        "Use unique task IDs and include both endpoints of every dependency in the task list.",
        "Treat the edge direction consistently. Reversing the edge makes dependent tasks appear before their prerequisites.",
      ],
      exercise: "Implement blockedTasks(tasks, dependencies), returning tasks in input order that remain blocked when the queue drains. For a ↔ b, b → c and an independent d, return ['a', 'b', 'c']. A fully orderable graph returns [].",
      solutionHint: "Filter the tasks by positive remaining in-degree after processing the queue. This result includes downstream tasks held up by a cycle.",
      solution: `function blockedTasks(tasks, dependencies) {
  const next = new Map(tasks.map(task => [task, []]));
  const incoming = new Map(tasks.map(task => [task, 0]));
  for (const [before, after] of dependencies) {
    next.get(before).push(after);
    incoming.set(after, incoming.get(after) + 1);
  }
  const ready = tasks.filter(task => incoming.get(task) === 0);
  for (let head = 0; head < ready.length; head++) {
    for (const dependent of next.get(ready[head])) {
      const remaining = incoming.get(dependent) - 1;
      incoming.set(dependent, remaining);
      if (remaining === 0) ready.push(dependent);
    }
  }
  return tasks.filter(task => incoming.get(task) > 0);
}`,
    },
    {
      title: "Dijkstra's algorithm for weighted routes",
      concept: "A weighted route can cost less even when it uses more steps. Dijkstra's algorithm maintains the best observed route cost to each vertex and settles the unsettled vertex with the lowest finite cost. Relaxing an edge means testing whether the cost to its start plus the edge weight improves the best known cost to its end.\n\nThis lesson uses finite, nonnegative edge weights. Under that condition, another unsettled route cannot later produce a cheaper path to the currently smallest vertex. The sample searches the distance map for the minimum on each round. A priority queue is a common way to reduce that selection work for sparse graphs.",
      example: `function routeCosts(graph, start) {
  const distance = new Map([...graph.keys()].map(node => [node, Infinity]));
  distance.set(start, 0);
  const settled = new Set();

  while (true) {
    let nearest = null;
    let bestCost = Infinity;
    for (const [node, cost] of distance) {
      if (!settled.has(node) && cost < bestCost) {
        nearest = node;
        bestCost = cost;
      }
    }
    if (nearest === null) return distance;
    settled.add(nearest);

    for (const [neighbor, weight] of graph.get(nearest)) {
      const candidate = bestCost + weight;
      if (candidate < distance.get(neighbor)) distance.set(neighbor, candidate);
    }
  }
}

const deliveries = new Map([
  ['dock', [['yard', 7], ['hub', 4]]],
  ['yard', [['lab', 2]]],
  ['hub', [['yard', 2], ['lab', 9]]],
  ['lab', []],
  ['annex', []],
]);
const costs = routeCosts(deliveries, 'dock');
console.log(costs.get('yard'), costs.get('lab'), costs.get('annex'));`,
      expectedOutput: "6 8 Infinity",
      walkthrough: "Dock sets tentative costs of 7 for yard and 4 for hub. Hub settles next and improves yard to 6 through its edge of weight 2. Yard improves lab to 8. Annex cannot be reached from dock, so its initial cost stays infinite.",
      complexity: {
        time: "O(V² + E) for V vertices and E directed edges. Each settlement scans up to V tentative distances and each reachable outgoing edge is relaxed once.",
        space: "O(V) beyond the input graph for distances and settled vertices.",
      },
      pitfalls: [
        "Use nonnegative weights and provide an adjacency list for every vertex. The worked example assumes the start is present and uses string vertex IDs.",
        "A tentative distance can still improve. Stop on the target only after it becomes the nearest unsettled vertex.",
      ],
      exercise: "Write leastTravelTime(graph, start, goal), returning the minimum travel cost or null for an unreachable goal or an unknown endpoint. The sample graph gives 8 from dock to lab.",
      solutionHint: "Use the same tentative-distance selection. Return when the target is selected for settlement.",
      solution: `function leastTravelTime(graph, start, goal) {
  if (!graph.has(start) || !graph.has(goal)) return null;
  const distance = new Map([...graph.keys()].map(node => [node, Infinity]));
  distance.set(start, 0);
  const settled = new Set();

  while (true) {
    let nearest = null;
    let bestCost = Infinity;
    for (const [node, cost] of distance) {
      if (!settled.has(node) && cost < bestCost) {
        nearest = node;
        bestCost = cost;
      }
    }
    if (nearest === null) return null;
    if (nearest === goal) return bestCost;
    settled.add(nearest);

    for (const [neighbor, weight] of graph.get(nearest)) {
      const candidate = bestCost + weight;
      if (candidate < distance.get(neighbor)) distance.set(neighbor, candidate);
    }
  }
}`,
    },
    {
      title: "Greedy scheduling with the earliest finishing interval",
      concept: "The objective is to accept as many non-overlapping reservations of one room as possible. Consider the reservations in order of finish time. Accept one when it starts at or after the end of the last selected reservation.\n\nAn exchange argument explains the choice. Take any maximum-size schedule and replace its first reservation with the earliest-finishing reservation. Every later reservation remains compatible because the new finish is at or before the old finish. Repeat the argument on the remaining compatible requests. This gives a maximum count when reservations have equal value.",
      example: `function chooseSessions(sessions) {
  const ordered = sessions.slice().sort((a, b) => a.end - b.end);
  const selected = [];
  let lastEnd = -Infinity;
  for (const session of ordered) {
    if (session.start < lastEnd) continue;
    selected.push(session.name);
    lastEnd = session.end;
  }
  return selected;
}

const rooms = [
  { name: 'maps', start: 9, end: 12 },
  { name: 'badges', start: 9, end: 10 },
  { name: 'audio', start: 10, end: 11 },
  { name: 'lunch', start: 11, end: 13 },
  { name: 'tour', start: 12, end: 14 },
];
console.log(chooseSessions(rooms).join(' '));`,
      expectedOutput: "badges audio lunch",
      walkthrough: "Badges finishes at 10 and audio can start at exactly 10. Maps started before audio ends, so skip it. Lunch starts at 11 and follows audio. Tour starts before lunch ends, so the chosen schedule has three sessions.",
      complexity: {
        time: "O(n log n) for a comparison sort plus an O(n) scan over n sessions.",
        space: "O(n) for the copy and selected names, plus the JavaScript engine's sorting workspace.",
      },
      pitfalls: [
        "Treat intervals as half-open with start strictly below end. One can begin exactly when another ends.",
        "Align the rule with the objective. Maximizing total reward with different session values requires a weighted scheduling method.",
      ],
      exercise: "Write minimumRemovals(intervals) for a list of [start, end] pairs. Return the minimum number of removals needed to leave a non-overlapping schedule. The list [[0, 7], [0, 2], [2, 4], [3, 5], [4, 8]] needs 2 removals.",
      solutionHint: "Find the maximum number that can stay, then subtract it from the original count.",
      solution: `function minimumRemovals(intervals) {
  const ordered = intervals.slice().sort((a, b) => a[1] - b[1]);
  let keep = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of ordered) {
    if (start >= lastEnd) {
      keep++;
      lastEnd = end;
    }
  }
  return intervals.length - keep;
}`,
    },
    {
      title: "Dynamic programming for exact credit totals",
      concept: "A credit system offers positive denominations that can each be used repeatedly. For a requested total, find the smallest number of credits that add up exactly. A locally attractive denomination can leave a poor remainder. With denominations 1, 3 and 4, taking 4 first needs three credits to reach 6, while using 3 twice needs two.\n\nLet best[a] mean the minimum count for exact total a. Start with best[0] = 0 and all other entries infinite. Every last denomination d gives one candidate, best[a − d] + 1. Positive denominations ensure smaller totals get solved before their answers are used.",
      example: `function minimumCredits(denominations, total) {
  const best = Array(total + 1).fill(Infinity);
  best[0] = 0;
  for (let amount = 1; amount <= total; amount++) {
    for (const value of denominations) {
      if (value <= amount) {
        best[amount] = Math.min(best[amount], 1 + best[amount - value]);
      }
    }
  }
  return Number.isFinite(best[total]) ? best[total] : null;
}

console.log(minimumCredits([1, 3, 4], 6));
console.log(minimumCredits([4, 6], 5));
console.log(minimumCredits([4, 6], 0));`,
      expectedOutput: "2\nnull\n0",
      walkthrough: "For amount 6, trying 1 gives one plus the best for 5. Trying 3 gives one plus the best for 3, which is two credits. Trying 4 gives one plus the best for 2. The two-credit result wins. With denominations 4 and 6, every attempted path to 5 leaves an impossible remainder.",
      complexity: {
        time: "O(total × k) table updates for k denominations, plus O(total + 1) initialization.",
        space: "O(total + 1) for one value per possible subtotal.",
      },
      pitfalls: [
        "Require positive integer denominations and a nonnegative integer total. Increasing the numeric total also increases the table size.",
        "Use distinct denominations when counting combinations. Repeating the same denomination as two choices can overcount ways.",
      ],
      exercise: "Implement countCreditCombinations(denominations, total) for distinct positive integer denominations. Count unordered combinations using each denomination any number of times. For [1, 3, 4] and 6 there are 4 combinations. The empty selection counts once at total zero.",
      solutionHint: "Put denominations in the outer loop. Inside, update amounts in increasing order, so each denomination can be reused while combinations are generated in one fixed denomination order.",
      solution: `function countCreditCombinations(denominations, total) {
  const ways = Array(total + 1).fill(0);
  ways[0] = 1;
  for (const value of denominations) {
    for (let amount = value; amount <= total; amount++) {
      ways[amount] += ways[amount - value];
    }
  }
  return ways[total];
}`,
    },
  ],
  quiz: [
    {
      question: "When should a neighbor be marked seen in the explicit-stack traversal?",
      options: [
        "After the whole component is found",
        "When it is pushed",
        "Every time an edge leads to it",
        "When a different component begins",
      ],
      correct: 1,
      explanation: "Marking on push prevents several pending branches from adding the same vertex again.",
    },
    {
      question: "When does a dependent task become ready in Kahn's algorithm?",
      options: [
        "It has the fewest outgoing edges",
        "Its ID sorts first",
        "Its remaining in-degree reaches zero",
        "It is part of a cycle",
      ],
      correct: 2,
      explanation: "Zero incoming edges in the remaining graph means every prerequisite has been processed.",
    },
    {
      question: "Which assumption makes the smallest tentative distance safe to settle in Dijkstra's algorithm?",
      options: [
        "Edge weights are nonnegative",
        "Every edge links to the next task",
        "Vertices have at most one neighbor",
        "All routes use the same number of edges",
      ],
      correct: 0,
      explanation: "With nonnegative weights, following a path through an unsettled vertex cannot reduce the currently smallest known cost.",
    },
    {
      question: "What objective does earliest-finish greedy scheduling solve in the example?",
      options: [
        "Maximize covered minutes",
        "Maximize total reward when rewards vary",
        "Minimize the room's last closing time",
        "Maximize the count of compatible reservations",
      ],
      correct: 3,
      explanation: "An earliest finish leaves time for every subsequent reservation of an optimal equal-value schedule.",
    },
    {
      question: "In the minimum-credit table, why is best[0] equal to zero?",
      options: [
        "Zero makes every subtotal possible",
        "An empty selection reaches zero with no credits",
        "Every denomination divides zero",
        "The largest denomination is zero",
      ],
      correct: 1,
      explanation: "The empty selection is the valid base case for an exact total of zero.",
    },
  ],
};

export const DSA_EXTENDED_TUTORIALS: LearningCourse[] = [arrayPatterns, dataStructures, algorithmDesign];

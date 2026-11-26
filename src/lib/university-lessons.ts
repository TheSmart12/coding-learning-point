export type LessonQuestion = { prompt: string; options: string[]; answer: number; explanation: string };
export type UniversityLesson = {
  id: string; domainId: string; title: string; duration: string; level: string;
  objectives: string[]; content: string; exercise: string; submission: string;
  rubric: { criterion: string; points: number }[]; questions: LessonQuestion[];
};

const PUBLISHED_LESSONS: UniversityLesson[] = [
  {
    id: 'computing-bits-bytes',
    domainId: 'computing-foundations',
    title: 'How Computers Represent Information',
    duration: '35 min',
    level: 'Foundation',
    objectives: ['Explain bits, bytes and binary place values', 'Convert small decimal integers to binary', 'Describe why text needs an encoding'],
    content: `## Read a byte from a classroom sensor

The sensor reports its status as one byte. A bit stores one of two values, 0 or 1. A byte contains eight bits. By convention we write the most significant bit on the left. The rightmost places carry values 1, 2, 4 and 8. Each step to the left doubles the place value.

To read \`00001101\` as an unsigned integer, add the place values wherever the bit is 1. Here that gives 8 + 4 + 1 = 13. Read the sensor manual before interpreting that 13. A different field in the same message might use the same byte to represent a set of status flags.

## Encode a number and inspect text bytes

Run this JavaScript in Node.js or a modern browser console. Converting a number to base 2 produces a string of binary digits. Padding with leading zeros preserves the requested width.

\`\`\`js
function toByte(value) {
  if (!Number.isInteger(value) || value < 0 || value > 255) {
    throw new RangeError('Expected an integer from 0 to 255');
  }
  return value.toString(2).padStart(8, '0');
}
console.log(toByte(13));
console.log(Number.parseInt('00001101', 2));
const encoder = new TextEncoder();
console.log(encoder.encode('A').length, encoder.encode('é').length);
\`\`\`

The three lines are \`00001101\`, \`13\` and \`1 2\`. TextEncoder encodes both characters as UTF-8. The letter A takes one byte and the accented letter used here takes two. The byte length depends on the encoding and the actual text.

## Common mistakes

- Parsing binary digits as decimal. Pass radix 2 when decoding a binary string whose digits you have validated.
- Padding a value that is too large. Padding adds zeros to short strings and leaves longer strings alone. Reject out-of-range input before formatting.
- Confusing bits per second with bytes. At an ideal rate of 8 megabits per second, one decimal megabyte takes one second to transfer. Real transfers also have protocol overhead.

## Check your exercise

In a five-bit representation, 0 is \`00000\`, 13 is \`01101\` and 31 is \`11111\`. The supplied byte fragment \`10110\` decodes to 16 + 4 + 2 = 22. If you write a program, check how it rejects 32 and -1.`,
    exercise: 'Build a five-bit conversion table for the integers 0 through 31. Use a short program or calculate the values by hand. Decode 10110 and show which place values you added.',
    submission: 'Submit the table, the decoding calculation, and a paragraph explaining how a numeric field and a text field can interpret stored bytes differently.',
    rubric: [{ criterion: 'Correct five-bit conversion table', points: 4 }, { criterion: 'Correct decoding with place values', points: 3 }, { criterion: 'Clear explanation of storage and encoding', points: 3 }],
    questions: [
      { prompt: 'How many bits are in one byte?', options: ['4', '8', '16', '32'], answer: 1, explanation: 'A byte is a group of eight bits.' },
      { prompt: 'What is binary 1011 in decimal?', options: ['9', '10', '11', '13'], answer: 2, explanation: '8 + 0 + 2 + 1 = 11.' },
      { prompt: 'Why does a byte need an encoding to represent text?', options: ['Bytes cannot be stored', 'The encoding maps byte patterns to characters', 'Every character is exactly one bit', 'Text is stored only as images'], answer: 1, explanation: 'An agreed character encoding defines how byte sequences map to characters.' },
    ],
  },
  {
    id: 'computing-algorithms',
    domainId: 'computing-foundations',
    title: 'Algorithms, Pseudocode & Problem Decomposition',
    duration: '40 min',
    level: 'Foundation',
    objectives: ['Describe an algorithm as a finite sequence of steps', 'Break a vague task into inputs, processing and outputs', 'Compare the costs and requirements of linear and binary search'],
    content: `## Specify the problem

An algorithm is a finite, unambiguous procedure for solving a problem. Start by deciding what the caller supplies and what your procedure returns. To find a workshop registration in an array of unique, ascending numeric IDs, return the matching index or -1 when the ID is absent.

## Start with linear search

In pseudocode, inspect each ID from left to right. Return its index if it matches. If the loop finishes, return -1. Linear search works on an unsorted array and checks n elements in the worst case for an array of length n.

## Use ordering to discard candidates

Binary search keeps a range from low through high. If the middle value is smaller than the target, all values at and below that index are too small. If the middle value is larger, exclude that index and every value above it. The search ends when it finds the target or runs out of candidates.

\`\`\`js
function findRegistration(ids, target) {
  let low = 0;
  let high = ids.length - 1;
  while (low <= high) {
    const middle = low + Math.floor((high - low) / 2);
    if (ids[middle] === target) return middle;
    if (ids[middle] < target) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}
const ids = [4, 9, 15, 22, 31, 40];
console.log(findRegistration(ids, 31));
console.log(findRegistration(ids, 21));
console.log(findRegistration([], 31));
\`\`\`

The results are \`4\`, \`-1\` and \`-1\`, each on its own line. Searching for 31 first checks index 2 (value 15) and then index 4 (value 31). With an array of 1,024 sorted values, the loop inspects at most 11 middle elements. This is logarithmic growth, O(log n). If the list is unsorted and you only need one lookup, a linear scan avoids the cost of preparing the list.

## Common mistakes

- Forgetting the last candidate. With inclusive bounds, continue while low is less than or equal to high.
- Keeping the index you just ruled out. Setting low to middle instead of middle + 1 can leave the same interval in place.
- Mixing up a value and its index. In the example, a successful search returns 4 for ID 31.
- Assuming sorting semantics match. JavaScript's default array sort compares strings. When sorting numbers, supply a numeric comparison function.

## Check your exercise

For the second-largest distinct score, \`[8, 8, 5, 2]\` gives \`5\`, \`[-6, -2, -9]\` gives \`-6\` and \`[3, 3]\` has no result. Choose an explicit absence value and check an empty list and a one-element list. A one-pass solution stores the largest and second-largest distinct scores seen so far.`,
    exercise: 'Write pseudocode that finds the second-largest distinct number in a list of finite numbers. Define the return value when the input contains fewer than two distinct values.',
    submission: 'Submit your pseudocode, five test cases with expected results, and the worst-case time cost in terms of the list length.',
    rubric: [{ criterion: 'Correct decomposition and edge-case policy', points: 3 }, { criterion: 'Pseudocode returns the second distinct maximum', points: 4 }, { criterion: 'Useful tests and complexity explanation', points: 3 }],
    questions: [
      { prompt: 'Which condition is required for ordinary binary search?', options: ['The data must be sorted', 'The data must contain only integers', 'The list must have an even length', 'The list must be stored in a database'], answer: 0, explanation: 'Binary search uses ordering to discard about half of the remaining interval.' },
      { prompt: 'What does O(n) describe for linear search?', options: ['Constant work', 'Work proportional to input size', 'Work proportional to n squared', 'A guaranteed exact number of steps'], answer: 1, explanation: 'In the worst case, linear search checks each item once.' },
      { prompt: 'Why specify edge cases before implementation?', options: ['To make code longer', 'To avoid writing tests', 'To make expected behavior explicit', 'To guarantee no bugs'], answer: 2, explanation: 'Explicit edge-case behavior makes the solution testable and reduces ambiguity.' },
    ],
  },
  {
    id: 'programming-variables-types',
    domainId: 'programming',
    title: 'Variables, Values & Types',
    duration: '35 min',
    level: 'Foundation',
    objectives: ['Distinguish a variable name from the value it refers to', 'Choose appropriate primitive types', 'Validate converted input against a stated contract'],
    content: `## Choose types by meaning

A variable gives a name to a value. Use const for a binding you will keep and let for a binding you will reassign. For a course page, the title is a string, the number of completed lessons is a number, and whether results are visible is a boolean. An ID that preserves leading zeros should stay a string.

JavaScript primitives also include undefined, null, bigint and symbol. An object or array can change even when a const binding still points to it. Use strict equality when you want a comparison without type coercion. For example, \`'5' === 5\` is false.

## Convert and validate a seat limit

A form field supplies text. Our rule allows only decimal digits, with surrounding whitespace allowed. After conversion, the number must be from 1 through 40. The function returns an object that tells the caller whether to use the value or display an error.

\`\`\`js
function parseSeatLimit(raw) {
  if (typeof raw !== 'string' || !/^[0-9]+$/.test(raw.trim())) {
    return { ok: false, error: 'Enter a whole number of seats.' };
  }
  const seats = Number(raw.trim());
  if (!Number.isInteger(seats) || seats < 1 || seats > 40) {
    return { ok: false, error: 'Choose between 1 and 40 seats.' };
  }
  return { ok: true, seats };
}
for (const input of [' 12 ', '', '41']) {
  const result = parseSeatLimit(input);
  console.log(result.ok ? result.seats : result.error);
}
\`\`\`

The three lines are \`12\`, \`Enter a whole number of seats.\` and \`Choose between 1 and 40 seats.\`. The first test checks text syntax and the second checks whether the numeric value satisfies the application rule.

## Common mistakes

- Converting an empty field directly with Number. Number converts an empty string and a string of only spaces to zero.
- Using parseInt alone for complete input validation. For example, it can return 12 for \`'12seats'\`.
- Checking truthiness instead of the accepted types. In an age field, numeric zero can be a valid age even though it is falsy.

## Check your exercise

Accept numeric integers and strings of decimal digits after trimming. Return the same numeric value for \`21\` and \`'21'\`. Accept \`0\` and \`120\` at the boundaries. Reject \`''\`, \`'twenty-one'\`, \`-1\`, \`121\`, \`3.5\` and \`null\`. A useful first step is to branch on typeof before calling any string method.`,
    exercise: 'Write a function that accepts an unknown age input, validates it against the rules above and returns either an integer from 0 to 120 or a clear error result.',
    submission: 'Submit the function and tests for all cases in the exercise check. Explain what happens if empty text is converted before it is validated.',
    rubric: [{ criterion: 'Safe conversion and validation', points: 4 }, { criterion: 'All boundary and invalid-input tests', points: 4 }, { criterion: 'Readable naming and explanation', points: 2 }],
    questions: [
      { prompt: 'Which declaration prevents reassignment of the binding?', options: ['var', 'let', 'const', 'function'], answer: 2, explanation: 'A const binding cannot be reassigned, though referenced objects may still be mutable.' },
      { prompt: 'What does Number("hello") return?', options: ['0', 'null', 'NaN', 'undefined'], answer: 2, explanation: 'The string cannot be parsed as a number, so the result is NaN.' },
      { prompt: 'Why prefer === in JavaScript?', options: ['It always compares objects deeply', 'It avoids implicit type coercion', 'It is only for strings', 'It converts both values to numbers'], answer: 1, explanation: 'Strict equality compares without coercing operands to a common type.' },
    ],
  },
];

export function getPublishedLessons(): UniversityLesson[] {
  return PUBLISHED_LESSONS;
}

export function getLesson(id: string) {
  return getPublishedLessons().find((lesson) => lesson.id === id);
}

export function getLessonsForDomain(domainId: string) {
  return getPublishedLessons().filter((lesson) => lesson.domainId === domainId);
}

export function getPublishedLessonCount() {
  return getPublishedLessons().length;
}

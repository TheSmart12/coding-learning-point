import type { LearningCourse } from './career-courses';

export const PYTHON_EXTENDED_TUTORIALS: LearningCourse[] = [
  {
    id: 'python-data-structures',
    title: 'Python Data Structures',
    track: 'BACKEND',
    level: 'Beginner',
    why: 'Choose a list, tuple, dictionary, or set for the data your Python program needs to keep.',
    source: 'https://docs.python.org/3/tutorial/datastructures.html',
    jobPrep: false,
    prerequisite: { label: 'Python Foundations', href: '/learning/python-foundations' },
    outcomes: [
      'Build and filter ordered data with list comprehensions.',
      'Unpack fixed records stored in tuples.',
      'Count occurrences with dictionaries and remove duplicates using sets.',
    ],
    lessons: [
      {
        title: 'Lists and list comprehensions',
        concept: 'A list keeps items in order and lets you add, remove, or replace them. A list comprehension builds a new list from an iterable. The expression before for determines what the new list stores. An if clause after the loop keeps only items that pass the condition.\n\nSave each sample as lesson.py and run python lesson.py with Python 3. On systems where Python 3 is named python3, use python3 lesson.py.',
        example: String.raw`prices = [12, 7, 18, 7]
discounted = [price - 2 for price in prices if price >= 10]

print(discounted)
print(prices)`,
        expectedOutput: '[10, 16]\n[12, 7, 18, 7]',
        walkthrough: 'The first and third prices meet the minimum of 10. The expression subtracts 2 from each of them. The result preserves their order. The source list still contains all four original prices.',
        pitfalls: ['Assigning one list variable to another creates a second reference to the same list.', 'list.sort() reorders the existing list and returns None. sorted() creates a new list.', 'Use a regular loop if the comprehension needs several separate decisions.'],
        exercise: 'Given [3, -1, 5, 0, -4], build a list of the squares of nonnegative numbers. The result should be [9, 25, 0].',
        solutionHint: 'Keep values greater than or equal to zero, then square each one.',
        solution: String.raw`readings = [3, -1, 5, 0, -4]
nonnegative_squares = [reading ** 2 for reading in readings if reading >= 0]
print(nonnegative_squares)`,
      },
      {
        title: 'Tuples and unpacking fixed records',
        concept: 'A tuple keeps its items in order and disallows replacing an item at an index. It can hold a small record, such as a room name and seat count. Unpacking assigns each item from the record to a separate variable.',
        example: String.raw`rooms = [("Oak", 12), ("Elm", 8), ("Ash", 15)]

for name, capacity in rooms:
    if capacity >= 10:
        print(f"{name}: {capacity} seats")`,
        expectedOutput: 'Oak: 12 seats\nAsh: 15 seats',
        walkthrough: 'The loop unpacks each record into name and capacity. Oak has 12 seats and is printed. Elm has 8 seats and is skipped. Ash has 15 seats and is printed after Oak.',
        pitfalls: ['Plain unpacking requires as many variables as the tuple has items.', 'A one-item tuple uses a trailing comma, for example (12,).', 'A tuple can hold a reference to a mutable object. The tuple cannot replace that reference, while the object itself can still change.'],
        exercise: 'Unpack (3, -2) and (-1, 4) as x and y. Print each point’s grid distance from the origin. Each distance should be 5.',
        solutionHint: 'For moves along the grid axes, the distance is abs(x) + abs(y).',
        solution: String.raw`points = [(3, -2), (-1, 4)]

for x, y in points:
    print(abs(x) + abs(y))`,
      },
      {
        title: 'Dictionaries and frequency counts',
        concept: 'A dictionary maps keys to values. When counting repeated keys, get(key, 0) gives the existing count or zero when the key is absent. Store one more than that count back into the dictionary.',
        example: String.raw`visits = ["Oak", "Elm", "Oak", "Ash", "Oak"]
counts = {}

for room in visits:
    counts[room] = counts.get(room, 0) + 1

for room in sorted(counts):
    print(f"{room}: {counts[room]}")`,
        expectedOutput: 'Ash: 1\nElm: 1\nOak: 3',
        walkthrough: 'The first Oak visit creates an entry with count 1. Elm and Ash also get entries. Each later Oak visit adds 1 to its existing entry. sorted(counts) lets the report print room names in alphabetical order.',
        pitfalls: ['counts[room] raises KeyError if the room is missing.', 'Treat keys like Oak and oak as distinct unless the data rules say to normalize them.', 'Printing in sorted order does extra work. Sort only when the report needs it.'],
        exercise: 'Count the labels in ["in", "out", "in", "in"]. Print the totals for in, out, and missing in that order. The expected counts are 3, 1, and 0.',
        solutionHint: 'Build the counts in one loop. Use get again when displaying labels that may be missing.',
        solution: String.raw`events = ["in", "out", "in", "in"]
totals = {}

for label in events:
    totals[label] = totals.get(label, 0) + 1

for label in ["in", "out", "missing"]:
    print(totals.get(label, 0))`,
      },
      {
        title: 'Sets, membership, and duplicate removal',
        concept: 'A set stores unique hashable values such as strings and integers. Use it to check membership and combine groups. The & operator returns members shared by both sets. The - operator returns members of the left-hand set that are absent from the right.',
        example: String.raw`signed_up = {"mira", "dev", "jo"}
attended = {"mira", "jo", "sam"}

print("Attended after signup:", sorted(signed_up & attended))
print("Expected but absent:", sorted(signed_up - attended))`,
        expectedOutput: "Attended after signup: ['jo', 'mira']\nExpected but absent: ['dev']",
        walkthrough: 'Jo and Mira appear in both sets, so they are in the intersection. Dev is present only in signed_up. Sam did not sign up, so checking signed_up minus attended leaves Sam out.',
        pitfalls: ['Create an empty set with set(). The literal {} creates an empty dictionary.', 'Sets do not preserve input order. Use sorted() for predictable display.', 'Lists cannot be stored as set members because they are unhashable.'],
        exercise: 'Remove duplicate badge scans from ["mira", "dev", "mira", "jo", "dev"] and keep the first appearance of each badge. The result should be ["mira", "dev", "jo"].',
        solutionHint: 'Use a set to check what you have seen and a list to keep the original order.',
        solution: String.raw`scans = ["mira", "dev", "mira", "jo", "dev"]
seen = set()
unique = []

for badge in scans:
    if badge not in seen:
        seen.add(badge)
        unique.append(badge)

print(unique)`,
      },
    ],
    quiz: [
      { question: 'Which part of a filtered list comprehension says which input values to keep?', options: ['The if clause', 'The expression before for', 'The closing bracket', 'The name of the output variable'], correct: 0, explanation: 'The if clause controls which inputs are included. The expression before for transforms each included input.' },
      { question: 'What does name, seats = ("Oak", 12) assign?', options: ['Both variables get the full tuple', 'name is "Oak" and seats is 12', 'name is 12 and seats is "Oak"', 'Both variables get 12'], correct: 1, explanation: 'Unpacking assigns tuple elements to variables in order.' },
      { question: 'How do you read a dictionary count with a fallback of zero?', options: ['counts[key] + 0', 'len(counts)', 'counts.get(key, 0)', 'counts.keys()[0]'], correct: 2, explanation: 'get returns the value when the key exists and the fallback when it is absent.' },
      { question: 'Which expression keeps items found in both sets a and b?', options: ['a - b', 'a | b', 'a ^ b', 'a & b'], correct: 3, explanation: 'The intersection operator & keeps only items that appear in both sets.' },
    ],
  },
  {
    id: 'python-practical-programming',
    title: 'Practical Python Programming',
    track: 'BACKEND',
    level: 'Beginner to intermediate',
    why: 'Read files, handle invalid input, model state in a class, and check behavior with automated tests.',
    source: 'https://docs.python.org/3/tutorial/',
    jobPrep: false,
    prerequisite: { label: 'Python Data Structures', href: '/learning/python-data-structures' },
    outcomes: [
      'Read and write a UTF-8 text file with a predictable lifetime.',
      'Catch the exceptions you expect at an input boundary.',
      'Use a class to enforce rules and unittest to check them.',
    ],
    lessons: [
      {
        title: 'Read and write text files safely',
        concept: 'Use with open(...) to close a file when the block exits. Pass encoding="utf-8" when the file format expects UTF-8. Use w mode to create or replace a text file, and r mode to read its existing contents. The example works in a temporary directory that Python cleans up at the end.',
        example: String.raw`from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as directory:
    path = Path(directory) / "rooms.txt"

    with path.open("w", encoding="utf-8") as stream:
        stream.write("Oak\nElm\nAsh\n")

    with path.open("r", encoding="utf-8") as stream:
        for line in stream:
            print(line.rstrip("\n"))`,
        expectedOutput: 'Oak\nElm\nAsh',
        walkthrough: 'The first with block opens the file and writes three lines. Leaving the block closes the file before the second block opens it for reading. Iteration reads one line at a time. Removing the stored newline lets print supply its own.',
        pitfalls: ['Opening an existing file in w mode clears its previous content.', 'Choose a predictable encoding when saving a file that another program will read.', 'strip() also removes spaces and tabs. Use rstrip("\\n") when you want to keep them.'],
        exercise: 'Write a file with Oak and Elm on separate lines. Append Ash with a mode, then read the file and print the three room names on one line separated by commas.',
        solutionHint: 'Close the writer before opening the appender. read_text() can read a small complete file, and splitlines() separates its lines.',
        solution: String.raw`from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as directory:
    path = Path(directory) / "rooms.txt"
    path.write_text("Oak\nElm\n", encoding="utf-8")
    with path.open("a", encoding="utf-8") as stream:
        stream.write("Ash\n")

    rooms = path.read_text(encoding="utf-8").splitlines()
    print(", ".join(rooms))`,
      },
      {
        title: 'Validate input with exceptions',
        concept: 'Converting text with int() raises ValueError when the text does not represent an integer. Catch that exception around the conversion. Then apply the rules for your program. In this example, negative seat counts are valid integers and invalid bookings.',
        example: String.raw`def read_seats(text):
    try:
        seats = int(text)
    except ValueError:
        return None

    if seats < 0:
        return None
    return seats

for text in ["12", "many", "-2", "0"]:
    seats = read_seats(text)
    if seats is None:
        print("Invalid")
    else:
        print(seats)`,
        expectedOutput: '12\nInvalid\nInvalid\n0',
        walkthrough: 'The first input converts to 12. The word many raises ValueError. The string -2 converts successfully and fails the negative-value check. The string 0 produces zero, which the final check prints as a valid result.',
        pitfalls: ['Check seats is None. A truthiness check would also reject a valid zero.', 'Keep the try block small so it catches exceptions from the operation you intend.', 'Catch the errors you can handle and let unexpected failures reach the caller.'],
        exercise: 'Write read_rating(text) to accept integers from 1 to 5 inclusive. For ["5", "3.5", "0", "1"], print 5, Invalid, Invalid, and 1.',
        solutionHint: 'Catch ValueError, then use the chained comparison 1 <= rating <= 5.',
        solution: String.raw`def read_rating(text):
    try:
        rating = int(text)
    except ValueError:
        return None
    return rating if 1 <= rating <= 5 else None

for text in ["5", "3.5", "0", "1"]:
    rating = read_rating(text)
    print("Invalid" if rating is None else rating)`,
      },
      {
        title: 'Classes and state changes',
        concept: 'A class gives state and the methods that update it a common home. __init__ establishes the initial state. self names the instance a method is working on. A leading underscore marks an attribute as an internal detail by convention. Use methods to keep all changes subject to the same checks.',
        example: String.raw`class BookingDesk:
    def __init__(self, capacity):
        if capacity < 0:
            raise ValueError("Capacity must be nonnegative")
        self._remaining = capacity

    def reserve(self, seats):
        if seats < 1 or seats > self._remaining:
            return False
        self._remaining -= seats
        return True

    def remaining(self):
        return self._remaining


desk = BookingDesk(5)
print(desk.reserve(3))
print(desk.reserve(4))
print(desk.remaining())`,
        expectedOutput: 'True\nFalse\n2',
        walkthrough: 'The new instance starts with five seats. Reserving three leaves two. Reserving four fails and skips the subtraction. The final remaining count is still two.',
        pitfalls: ['Initialize instance state in __init__.', 'Use a method to update the state so every change follows the same checks.', 'An underscore expresses a convention. Python still allows callers to access the attribute.'],
        exercise: 'Add a release method that restores reserved seats without exceeding the initial capacity. With a desk of five and three reserved seats, release two twice. Expect True, False, and four remaining.',
        solutionHint: 'Keep the capacity on the instance. Compare the number to release with capacity minus the remaining seats.',
        solution: String.raw`class BookingDesk:
    def __init__(self, capacity):
        if capacity < 0:
            raise ValueError("Capacity must be nonnegative")
        self._capacity = capacity
        self._remaining = capacity

    def reserve(self, seats):
        if seats < 1 or seats > self._remaining:
            return False
        self._remaining -= seats
        return True

    def release(self, seats):
        if seats < 1 or seats > self._capacity - self._remaining:
            return False
        self._remaining += seats
        return True

    def remaining(self):
        return self._remaining


desk = BookingDesk(5)
desk.reserve(3)
print(desk.release(2))
print(desk.release(2))
print(desk.remaining())`,
      },
      {
        title: 'Verify behavior with unittest',
        concept: 'A unit test checks a specific behavior in a repeatable way. unittest discovers methods whose names start with test_. Use assertEqual for exact output. Pick cases that exercise both ordinary inputs and boundaries, such as an empty list.',
        example: String.raw`import io
import unittest


def count_free_seats(seats):
    return sum(seat == "free" for seat in seats)


class SeatTests(unittest.TestCase):
    def test_mixed_seats(self):
        self.assertEqual(count_free_seats(["free", "booked", "free"]), 2)

    def test_empty_list(self):
        self.assertEqual(count_free_seats([]), 0)


suite = unittest.defaultTestLoader.loadTestsFromTestCase(SeatTests)
details = io.StringIO()
result = unittest.TextTestRunner(stream=details).run(suite)
if not result.wasSuccessful():
    raise SystemExit(details.getvalue())
print(f"Tests passed: {result.testsRun}")`,
        expectedOutput: 'Tests passed: 2',
        walkthrough: 'The loader finds both test_ methods. The first checks that the function counts only free seats. The second checks that zero is returned when there are no seats. The runner reports how many checks passed, or prints the failing assertions before exiting.',
        pitfalls: ['Name test methods for the behaviors they verify.', 'Test empty and boundary values as well as the ordinary case.', 'Choose test expectations from the function contract before checking the implementation.'],
        exercise: 'Write and test first_free(seats). Return the index of the first free seat or None if every seat is booked. Include fixtures for a free seat at index zero, a later match, and no match.',
        solutionHint: 'Use enumerate to inspect index and value together. Return early on the first free seat.',
        solution: String.raw`import io
import unittest


def first_free(seats):
    for index, seat in enumerate(seats):
        if seat == "free":
            return index
    return None


class SeatTests(unittest.TestCase):
    def test_match_at_start(self):
        self.assertEqual(first_free(["free", "booked"]), 0)

    def test_later_match(self):
        self.assertEqual(first_free(["booked", "free", "free"]), 1)

    def test_no_match(self):
        self.assertIsNone(first_free(["booked"]))


suite = unittest.defaultTestLoader.loadTestsFromTestCase(SeatTests)
details = io.StringIO()
result = unittest.TextTestRunner(stream=details).run(suite)
if not result.wasSuccessful():
    raise SystemExit(details.getvalue())
print(f"Tests passed: {result.testsRun}")`,
      },
    ],
    quiz: [
      { question: 'When is a file closed by with open(...) as stream?', options: ['At the end of the with block', 'Only when Python exits', 'After the first read', 'When the file name changes'], correct: 0, explanation: 'The file context manager closes the file as execution leaves the with block, including when an exception exits the block.' },
      { question: 'Which check distinguishes a valid zero from an invalid result returned as None?', options: ['if value', 'if value is None', 'if not value', 'if value == False'], correct: 1, explanation: 'The identity check tests for the explicit missing-value marker. Zero is a valid integer and is not None.' },
      { question: 'What should reserve do when the requested seats exceed the current availability?', options: ['Force the reservation and fix it later', 'Change capacity', 'Return false before subtracting', 'Reset the availability to zero'], correct: 2, explanation: 'Checking the request first preserves the previous state and keeps the remaining count within its allowed range.' },
      { question: 'What does assertEqual(first_free(["free"]), 0) verify?', options: ['The list is empty', 'The function changes the input', 'The first element has index one', 'Index zero is accepted as a valid result'], correct: 3, explanation: 'Zero is the correct index when the first position matches. Testing it catches code that confuses zero with the missing result.' },
    ],
  },
];

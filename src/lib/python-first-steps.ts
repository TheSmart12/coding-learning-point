import type { LearningCourse } from './career-courses';

export const PYTHON_FIRST_STEPS: LearningCourse = {
  id: 'python-first-steps',
  title: 'Python Tutorial for Beginners',
  track: 'BACKEND',
  level: 'Beginner',
  why: 'Start with your first Python program. Learn to store values, make decisions, repeat steps and write small functions. Save each example as a .py file and run it with Python 3.',
  source: 'https://docs.python.org/3/tutorial/',
  jobPrep: false,
  outcomes: ['Print values and use variables.', 'Make choices with if.', 'Use a loop and turn repeated logic into a function.'],
  lessons: [
    {
      title: 'Your first Python program',
      concept: 'Use print to see what your program produces. Text goes inside quotes. A number such as 3 can be written without quotes. Give a value a name when you want to use it again.',
      example: `topic = "Python"
lessons = 3
print(topic)
print(lessons + 1)`,
      expectedOutput: 'Python\n4',
      walkthrough: 'The first line stores the text Python under the name topic. The second stores the number 3. The final line adds 1 before printing 4.',
      pitfalls: ['Keep quotes around text. Python treats an unquoted word as a name.', 'Keep numeric values unquoted when you want arithmetic.'],
      exercise: 'Store your chosen topic in a variable. Set completed to 2, then print the topic and what completed + 1 evaluates to.',
      solutionHint: 'Create two variables and call print twice.',
      solution: `topic = "Loops"
completed = 2
print(topic)
print(completed + 1)`,
    },
    {
      title: 'Make a decision with if and else',
      concept: 'An if statement checks a condition. Python runs the indented block under if when the condition is true. An else block covers the other case.',
      example: `completed = 3
if completed >= 3:
    print("Try the self-check")
else:
    print("Read another lesson")`,
      expectedOutput: 'Try the self-check',
      walkthrough: 'The condition asks whether 3 is at least 3. It is true, so Python prints the message inside the first block.',
      pitfalls: ['Add the colon at the end of if and else.', 'Keep indentation consistent inside each block.'],
      exercise: 'Print Ready when score is at least 70. Print Keep practicing for a lower score. Check a score of exactly 70.',
      solutionHint: 'Use >= so that the boundary value counts.',
      solution: `score = 70
if score >= 70:
    print("Ready")
else:
    print("Keep practicing")`,
    },
    {
      title: 'Repeat work with a for loop',
      concept: 'A list holds several values in order. A for loop takes one value from the list at a time. Keep a running total when you want to combine the values.',
      example: `minutes = [5, 10, 15]
total = 0
for session in minutes:
    total += session
print(total)`,
      expectedOutput: '30',
      walkthrough: 'Start at 0. The loop adds 5, then 10, then 15. The print call is outside the loop and runs once.',
      pitfalls: ['Start the total before the loop so it keeps its value from one step to the next.', 'Check indentation to decide whether a line should run once or on every step.'],
      exercise: 'Count how many sessions in [5, 15, 10, 20] are at least 10 minutes long. The result should be 3.',
      solutionHint: 'Add one to the count only when the current session meets the condition.',
      solution: `minutes = [5, 15, 10, 20]
count = 0
for session in minutes:
    if session >= 10:
        count += 1
print(count)`,
    },
    {
      title: 'Give repeated code a function name',
      concept: 'A function collects steps under a name. Give it input through parameters. Use return to send a result back to the code that called it.',
      example: `def total_minutes(days, minutes_per_day):
    return days * minutes_per_day

week = total_minutes(5, 20)
print(week)
print(total_minutes(2, 15))`,
      expectedOutput: '100\n30',
      walkthrough: 'The first call sends in 5 and 20 and stores the returned product. The second call uses new inputs and returns a new result.',
      pitfalls: ['Call the function with parentheses and the inputs it needs.', 'Put return inside the function so the caller receives the value.'],
      exercise: 'Write pages_left(total, read) and return total minus read. Check that pages_left(40, 15) returns 25, and pages_left(40, 40) returns 0.',
      solutionHint: 'Use two parameters and return the subtraction.',
      solution: `def pages_left(total, read):
    return total - read

print(pages_left(40, 15))
print(pages_left(40, 40))`,
    },
  ],
  quiz: [
    { question: 'What does print(3 + 1) display?', options: ['31', '3 + 1', '4', '3'], correct: 2, explanation: 'Both values are numbers, so Python adds them before printing.' },
    { question: 'Which condition includes a score of exactly 70?', options: ['score >= 70', 'score > 70', 'score < 70', 'score != 70'], correct: 0, explanation: 'The equals part includes the boundary value.' },
    { question: 'Where should a total start when adding a list of minutes?', options: ['Inside the loop after each addition', 'After the loop', 'At the length of the list', 'At zero before the loop'], correct: 3, explanation: 'Starting once at zero lets the loop keep each addition.' },
    { question: 'Which statement gives a function’s result back to its caller?', options: ['def', 'return', 'for', 'else'], correct: 1, explanation: 'A return statement passes the result back to the caller.' },
  ],
};

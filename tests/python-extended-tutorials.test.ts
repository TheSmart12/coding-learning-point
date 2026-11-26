import assert from 'node:assert/strict';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { test } from 'node:test';
import { PYTHON_EXTENDED_TUTORIALS } from '../src/lib/python-extended-tutorials';
import { PYTHON_FIRST_STEPS } from '../src/lib/python-first-steps';
import { FOUNDATION_COURSES } from '../src/lib/foundation-courses';

const foundations = FOUNDATION_COURSES.find(course => course.id === 'python-foundations')!;
const courses = [PYTHON_FIRST_STEPS, foundations, ...PYTHON_EXTENDED_TUTORIALS];

const expectedSolutions: Record<string, string[]> = {
  'python-first-steps': ['Loops\n3', 'Ready', '3', '25\n0'],
  'python-foundations': [
    '[True, False]',
    '7 checks passed',
    "[('python', 20.0), ('sql', 20.0)]",
    "[{'course': 'python'}]\nExpected a list of rows\nFile not found",
    "{'python': 10, 'sql': 0}\n2 Duplicate event ID\n3 minutes must be a nonnegative integer\n4 course is required",
  ],
  'python-data-structures': ['[9, 25, 0]', '5\n5', '3\n1\n0', "['mira', 'dev', 'jo']"],
  'python-practical-programming': ['Oak, Elm, Ash', '5\nInvalid\nInvalid\n1', 'True\nFalse\n4', 'Tests passed: 3'],
};

const candidates = process.env.PYTHON
  ? [{ command: process.env.PYTHON, args: [] }]
  : [{ command: 'python3', args: [] }, { command: 'python', args: [] }, { command: 'py', args: ['-3'] }];
const interpreter = candidates.find(({ command, args }) => {
  const result = spawnSync(command, [...args, '--version'], { encoding: 'utf8', timeout: 5000 });
  return result.status === 0 && /^Python 3\./.test(result.stdout.trim() || result.stderr.trim());
});

test('Python tutorial courses include traces, runnable practice, and explained checks', () => {
  if (process.env.PYTHON) assert.ok(interpreter, 'PYTHON must point to a working Python 3 executable.');
  assert.deepEqual(courses.map(course => course.id), Object.keys(expectedSolutions));
  let prerequisite: string | undefined;
  for (const course of courses) {
    assert.equal(course.prerequisite?.href, prerequisite);
    prerequisite = `/learning/${course.id}`;
    assert.equal(course.lessons.length, expectedSolutions[course.id].length);
    assert.equal(course.quiz.length, course === foundations ? 4 : course.lessons.length);
    for (const lesson of course.lessons) {
      assert.ok(lesson.expectedOutput && lesson.solution && lesson.walkthrough && lesson.pitfalls?.length);
    }
    for (const question of course.quiz) {
      assert.ok(question.options[question.correct] && question.explanation);
    }
  }
});

for (const course of courses) {
  for (const [index, lesson] of course.lessons.entries()) {
    test(lesson.title + ' example and solution run with the documented output', {
      skip: interpreter ? false : 'Python 3 is unavailable',
    }, () => {
      assert.ok(interpreter && lesson.expectedOutput && lesson.solution);
      const programs = [
        { code: lesson.example, output: lesson.expectedOutput, label: 'example' },
        { code: lesson.solution, output: expectedSolutions[course.id][index], label: 'solution' },
      ];
      for (const program of programs) {
        const result: SpawnSyncReturns<string> = spawnSync(interpreter.command, [...interpreter.args, '-I', '-c', program.code], {
          encoding: 'utf8',
          timeout: 5000,
        });
        assert.equal(result.status, 0, program.label + ': ' + (result.error?.message ?? result.stderr));
        assert.equal(result.stdout.replaceAll('\r\n', '\n').trimEnd(), program.output);
      }
    });
  }
}


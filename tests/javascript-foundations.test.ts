import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { FOUNDATION_COURSES } from '../src/lib/foundation-courses';

const course = FOUNDATION_COURSES.find(course => course.id === 'javascript-foundations')!;
const solutionOutputs = [
  '25\nEnter digits for the minutes\nEnter digits for the minutes\nEnter digits for the minutes\nUse 1 to 240 minutes',
  '1 2\nAttempt limit reached',
  'false\n["a"]\n50\n0',
  'Rows: 0\nResponse was not valid JSON\nResponse was not valid JSON\nHTTP 503\nRows missing',
  '["loops"]\n["joins"]\n["joins"]\n[]\n[]',
];

test('JavaScript Foundations examples and solutions run independently and produce the expected results', async t => {
  assert.equal(course.lessons.length, solutionOutputs.length);

  for (const [index, lesson] of course.lessons.entries()) {
    await t.test(lesson.title, () => {
      assert.ok(lesson.expectedOutput && lesson.exercise && lesson.solutionHint && lesson.solution);
      for (const [code, expected] of [[lesson.example, lesson.expectedOutput], [lesson.solution, solutionOutputs[index]]]) {
        const run = spawnSync(process.execPath, ['--input-type=commonjs'], { input: code, encoding: 'utf8', timeout: 5000 });
        assert.equal(run.status, 0, run.error?.message ?? run.stderr);
        assert.equal(run.stdout.replaceAll('\r\n', '\n').trimEnd(), expected);
      }
    });
  }
});

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { PROGRAMMING_EXTENDED_TUTORIALS } from '../src/lib/programming-extended-tutorials';

const fixtures = {
  'c-programming-foundations': {
    compiler: process.env.CC || 'gcc',
    standard: 'c17',
    extension: 'c',
    solutions: ['5\n4\n0', '3\n0', 'found 8\nempty 8', 'Mira-07\nBadge is too long', 'Oak\nNo booking', '3 4 2\nOriginal first: 2'],
  },
  'cpp-foundations': {
    compiler: process.env.CXX || 'g++',
    standard: 'c++17',
    extension: 'cpp',
    solutions: ['Valid\nInvalid\nInvalid\nInvalid', '18 22 22\nEmpty size: 0', '42\n60\n71', '2\n0\n2', 'true\nfalse\n4', 'Dev\nClosed Dev\nOwner empty: true'],
  },
} as const;

test('native tutorial courses contain worked examples, original exercises and explained quizzes', () => {
  assert.deepEqual(PROGRAMMING_EXTENDED_TUTORIALS.map(course => course.id), Object.keys(fixtures));
  for (const course of PROGRAMMING_EXTENDED_TUTORIALS) {
    const fixture = fixtures[course.id as keyof typeof fixtures];
    assert.equal(course.lessons.length, fixture.solutions.length);
    assert.equal(course.quiz.length, course.lessons.length);
    for (const lesson of course.lessons) {
      assert.ok(lesson.expectedOutput && lesson.solution && lesson.walkthrough && lesson.pitfalls?.length);
    }
    for (const question of course.quiz) {
      assert.ok(question.options[question.correct] && question.explanation);
      assert.equal(new Set(question.options).size, 4);
    }
  }
});

for (const course of PROGRAMMING_EXTENDED_TUTORIALS) {
  const fixture = fixtures[course.id as keyof typeof fixtures];
  const compilerCheck = spawnSync(fixture.compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
  const compilerMissing = (compilerCheck.error as NodeJS.ErrnoException | undefined)?.code === 'ENOENT';

  test(course.title + ' examples and solutions compile and match expected output', {
    skip: compilerMissing ? fixture.compiler + ' is not available' : false,
  }, async context => {
    assert.equal(compilerCheck.status, 0, compilerCheck.error?.message ?? compilerCheck.stderr);
    const tempRoot = realpathSync(tmpdir());
    const tempPath = mkdtempSync(join(tempRoot, 'clp-native-tutorial-'));
    context.after(() => {
      assert.equal(dirname(realpathSync(tempPath)), tempRoot);
      rmSync(tempPath, { recursive: true, force: true });
    });

    for (const [index, lesson] of course.lessons.entries()) {
      await context.test(lesson.title, () => {
        assert.ok(lesson.expectedOutput && lesson.solution);
        const programs = [
          { label: 'example', code: lesson.example, expected: lesson.expectedOutput },
          { label: 'solution', code: lesson.solution, expected: fixture.solutions[index] },
        ];
        for (const program of programs) {
          const basename = fixture.extension + '-' + index + '-' + program.label;
          const source = join(tempPath, basename + '.' + fixture.extension);
          const binary = join(tempPath, basename + (process.platform === 'win32' ? '.exe' : ''));
          writeFileSync(source, program.code + '\n', 'utf8');

          const build = spawnSync(fixture.compiler, [
            '-std=' + fixture.standard, '-Wall', '-Wextra', '-Werror', '-pedantic', source, '-o', binary,
          ], { encoding: 'utf8', timeout: 20_000 });
          assert.equal(build.status, 0, program.label + ' build: ' + (build.error?.message ?? build.stderr));

          const run = spawnSync(binary, [], { encoding: 'utf8', timeout: 5000 });
          assert.equal(run.status, 0, program.label + ' run: ' + (run.error?.message ?? run.stderr));
          assert.equal(run.stdout.replaceAll('\r\n', '\n').trimEnd(), program.expected);
        }
      });
    }
  });
}

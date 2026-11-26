import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { LEARNING_COURSES } from '../src/lib/career-courses';
import { CORE_TUTORIALS } from '../src/lib/core-tutorials';
import { STUDY_GUIDES } from '../src/lib/study-guides';
import { TUTORIAL_GROUPS } from '../src/lib/tutorial-topics';

test('every published tutorial and study guide appears once in the topic library', () => {
  const roots = TUTORIAL_GROUPS.flatMap(group => group.resources.map(resource => resource.href));
  const expected = [
    ...LEARNING_COURSES.map(course => `/learning/${course.id}`),
    ...STUDY_GUIDES.map(guide => `/study-guides/${guide.id}`),
  ];
  assert.equal(new Set(roots).size, roots.length);
  assert.deepEqual(roots.sort(), expected.sort());
  assert.equal(TUTORIAL_GROUPS.length, 10);
  assert.ok(TUTORIAL_GROUPS.every(group => group.resources.length > 0));
  assert.ok(TUTORIAL_GROUPS.find(group => group.id === 'programming')?.resources.some(resource => resource.id === 'python-first-steps'));
});

const [computerScience, developerTools] = CORE_TUTORIALS;
const solutionOutputs = [
  '{"editor":6,"sync":3}', '{"counts":[1,0,2],"total":3}', 'false\ntrue', '1',
  '1', 'lesson.txt', 'Review example', '2 edge cases passed',
];
const shell = process.platform === 'win32' ? 'powershell.exe' : 'pwsh';
const shellAvailable = spawnSync(shell, ['-NoProfile', '-Command', 'exit 0'], { timeout: 15000 }).status === 0;
const gitAvailable = spawnSync('git', ['--version'], { timeout: 15000 }).status === 0;

for (const [index, lesson] of [...computerScience.lessons, ...developerTools.lessons].entries()) {
  const usesShell = index >= computerScience.lessons.length && lesson.example.startsWith('$');
  const usesGit = usesShell && lesson.example.includes('git init');
  test(`${lesson.title} produces the documented example and exercise result`, {
    skip: usesShell && !shellAvailable ? 'PowerShell is unavailable' : usesGit && !gitAvailable ? 'Git is unavailable' : false,
  }, () => {
    assert.ok(lesson.expectedOutput && lesson.solution);
    const scratchRoot = usesGit && process.platform === 'win32' ? join(process.cwd(), 'backups') : tmpdir();
    mkdirSync(scratchRoot, { recursive: true });
    const base = realpathSync(scratchRoot);
    const fixture = mkdtempSync(join(base, 'clp-core-tutorial-'));
    const env = { ...process.env, CLP_TUTORIAL_TEST_DIR: fixture, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(fixture, 'gitconfig') };
    try {
      for (const [program, expected] of [[lesson.example, lesson.expectedOutput], [lesson.solution, solutionOutputs[index]]]) {
        const result = usesShell
          ? spawnSync(shell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', program.replaceAll('([IO.Path]::GetTempPath())', '$env:CLP_TUTORIAL_TEST_DIR')], { env, encoding: 'utf8', timeout: 15000 })
          : spawnSync(process.execPath, ['--input-type=commonjs'], { input: program, encoding: 'utf8', timeout: 5000 });
        assert.equal(result.status, 0, result.error?.message ?? result.stderr);
        assert.equal(result.stdout.trim().replaceAll('\r\n', '\n'), expected);
      }
    } finally {
      const target = realpathSync(fixture);
      assert.equal(dirname(target), base);
      rmSync(target, { recursive: true, force: true });
    }
  });
}

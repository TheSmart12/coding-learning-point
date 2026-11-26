import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { DSA_TUTORIALS } from '../src/lib/dsa-tutorials';
import { LEARNING_COURSES } from '../src/lib/career-courses';
import { searchDocuments } from '../src/lib/search-core';
import { PUBLIC_SEARCH_DOCUMENTS } from '../src/lib/search-static';

const cases = [
  { run: '[countOpenSlots([true, false, true]), countOpenSlots([])]', expected: [2, 0] },
  { run: "[firstRepeatedBadge(['mira','dev','dev','mira']), firstRepeatedBadge(['mira','dev'])]", expected: ['dev', null] },
  { run: '[bestShift([3, 1, 3], 2), bestShift([-8, -2, -4], 2), bestShift([1], 2)]', expected: [{ start: 0, sum: 4 }, { start: 1, sum: -6 }, null] },
  { run: '[firstShelfMatch([12, 19, 19, 37], 19), firstShelfMatch([12, 19, 19, 37], 20), firstShelfMatch([], 19)]', expected: [1, -1, -1] },
  { run: '(() => { const original = [4, -1, 4, 0]; return [sortTemperatures(original), original]; })()', expected: [[-1, 0, 4, 4], [4, -1, 4, 0]] },
  { run: "[firstBracketError('([)]'), firstBracketError('[('), firstBracketError('[]'), firstBracketError(')')]", expected: [2, 2, -1, 0] },
  {
    run: `(() => {
      const desk = new SizedDeskQueue();
      desk.enqueue('A');
      desk.enqueue('B');
      desk.dequeue();
      desk.enqueue('C');
      return [desk.size, desk.dequeue(), desk.dequeue(), desk.size];
    })()`,
    expected: [2, 'B', 'C', 0],
  },
  {
    run: `(() => {
      const leaf = { children: [] };
      return [folderHeight(leaf), folderHeight({ children: [leaf, { children: [leaf] }] })];
    })()`,
    expected: [0, 2],
  },
  {
    run: `(() => {
      const map = new Map([
        ['Gate', ['Cafe', 'Lab']], ['Cafe', ['Gate', 'Hall']], ['Lab', ['Gate', 'Hall']],
        ['Hall', ['Cafe', 'Lab', 'Library']], ['Library', ['Hall']],
      ]);
      return [
        openRoute(map, 'Gate', 'Library', new Set(['Cafe'])),
        openRoute(map, 'Gate', 'Library', new Set(['Cafe', 'Lab'])),
        openRoute(map, 'Gate', 'Gate', new Set()),
        openRoute(map, 'Gate', 'Library', new Set(['Library'])),
      ];
    })()`,
    expected: [['Gate', 'Lab', 'Hall', 'Library'], null, ['Gate'], null],
  },
];

test('DSA tutorials are discoverable by course name and exact lesson title', () => {
  assert.equal(LEARNING_COURSES.find(course => course.id === 'dsa-javascript'), DSA_TUTORIALS);
  assert.equal(DSA_TUTORIALS.lessons.length, cases.length);
  const [course] = searchDocuments(PUBLIC_SEARCH_DOCUMENTS, DSA_TUTORIALS.title, 'courses');
  assert.equal(course?.href, '/learning/dsa-javascript');
  const [lesson] = searchDocuments(PUBLIC_SEARCH_DOCUMENTS, 'Binary search for the first matching position', 'lessons');
  assert.equal(lesson?.href, '/learning/dsa-javascript#module-4');
});

for (const [index, lesson] of DSA_TUTORIALS.lessons.entries()) {
  test(`${lesson.title} runs as documented and solves the exercise`, () => {
    assert.ok(lesson.expectedOutput && lesson.solution);
    const output: string[] = [];
    runInNewContext(lesson.example, { console: { log: (...values: unknown[]) => output.push(values.map(String).join(' ')) } }, { timeout: 500 });
    assert.equal(output.join('\n'), lesson.expectedOutput);
    const fixture = cases[index];
    const result = runInNewContext(`${lesson.solution}\nJSON.stringify(${fixture.run})`, {}, { timeout: 500 });
    assert.deepEqual(JSON.parse(result), fixture.expected);
  });
}

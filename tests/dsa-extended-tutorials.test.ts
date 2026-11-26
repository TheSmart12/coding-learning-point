import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { DSA_EXTENDED_TUTORIALS } from '../src/lib/dsa-extended-tutorials';

const cases: Record<string, { expression: string; expected: unknown }> = {
  'Two pointers for mirrored strings': {
    expression: `[mirrorMismatch('atxyzta'), mirrorMismatch('🔭a🔭'), mirrorMismatch('')]`,
    expected: [[2, 4], null, null],
  },
  'Two-pointer pairs in sorted arrays': {
    expression: `[countAffordablePairs([2, 4, 4, 9], 8), countAffordablePairs([-5, -1, 1, 4], 0), countAffordablePairs([2], 4)]`,
    expected: [3, 4, 0],
  },
  'Prefix sums for repeated range totals': {
    expression: `(() => {
      const range = makeRangeTotal([8, -3, 6]);
      const invalid = [[1, 4], [2, 1], [-1, 1], [0, 1.5]];
      return [range(1, 3), range(2, 2), range(0, 3), invalid.every(bounds => {
        try { range(...bounds); return false; }
        catch (error) { return error instanceof RangeError; }
      })];
    })()`,
    expected: [3, 0, 11, true],
  },
  'Matrix region totals with 2D prefix sums': {
    expression: `(() => {
      const average = regionAverages([[3, 6, 2], [1, 8, 4], [0, 5, 7]]);
      return [average(1, 1, 3, 3), average(0, 0, 3, 3), average(0, 1, 3, 1), average(2, 2, 3, 3)];
    })()`,
    expected: [6, 4, null, 7],
  },
  'Stable merge sort and merging ordered streams': {
    expression: `[mergeUnique([1, 1, 6], [1, 4, 6, 7]), mergeUnique([], [-3, -3, 0]), mergeUnique([], [])]`,
    expected: [[1, 4, 6, 7], [-3, 0], []],
  },
  'Three-way quicksort for repeated values': {
    expression: `[splitByPivot([6, 2, 4, 4, 1], 4), splitByPivot([-1, 0, -1], -1), splitByPivot([], 6)]`,
    expected: [[[2, 1], [4, 4], [6]], [[], [-1, -1], [0]], [[], [], []]],
  },
  'Singly linked lists and link reversal': {
    expression: `(() => {
      const self = { next: null };
      self.next = self;
      const first = { next: { next: { next: null } } };
      first.next.next.next = first.next;
      return [hasCycle(null), hasCycle({ next: null }), hasCycle(self), hasCycle(first)];
    })()`,
    expected: [false, false, true, true],
  },
  'Binary search trees and nearest keys': {
    expression: `(() => {
      const bins = { key: 35, left: { key: 19, right: { key: 28 } }, right: { key: 56, left: { key: 49 } } };
      return [ceilingKey(bins, 50), ceilingKey(bins, 57), ceilingKey(bins, 28), ceilingKey(bins, 10), ceilingKey(null, 4)];
    })()`,
    expected: [56, null, 28, 19, null],
  },
  'Binary min-heaps and priority queues': {
    expression: `[isMinHeap([2, 9, 3, 11, 10]), isMinHeap([2, 9, 3, 8]), isMinHeap([1, 1, 1]), isMinHeap([])]`,
    expected: [true, false, true, true],
  },
  'Tries for prefix matching': {
    expression: `(() => {
      const count = makeMatcher(['cable', 'cab', 'card', 'bolt', 'cab']);
      return [count('ca'), count('cab'), count('z'), count(''), count('cable'), makeMatcher([])('')];
    })()`,
    expected: [3, 2, 0, 4, 1, 0],
  },
  'Fenwick trees for changing range totals': {
    expression: `(() => {
      const counter = makeRangeCounter(5);
      counter.add(0, 5);
      counter.add(2, 7);
      counter.add(4, 3);
      counter.add(2, -2);
      let invalidRange = false;
      try { counter.sum(3, 2); } catch (error) { invalidRange = error instanceof RangeError; }
      return [counter.sum(0, 5), counter.sum(1, 3), counter.sum(2, 2), invalidRange];
    })()`,
    expected: [13, 5, 0, true],
  },
  'Depth-first search and connected components': {
    expression: `(() => {
      const graph = new Map([['a', ['b', 'c']], ['b', ['a', 'c']], ['c', ['a', 'b']], ['d', []], ['e', []]]);
      return [largestComponent(graph), largestComponent(new Map()), largestComponent(new Map([['alone', []]]))];
    })()`,
    expected: [3, 0, 1],
  },
  'Topological sorting for dependent tasks': {
    expression: `[blockedTasks(['a', 'b', 'c', 'd'], [['a', 'b'], ['b', 'a'], ['b', 'c']]), blockedTasks(['a', 'b', 'c'], [['a', 'b'], ['b', 'c']]), blockedTasks([], [])]`,
    expected: [['a', 'b', 'c'], [], []],
  },
  "Dijkstra's algorithm for weighted routes": {
    expression: `(() => {
      const graph = new Map([
        ['dock', [['yard', 7], ['hub', 4]]], ['yard', [['lab', 2]]],
        ['hub', [['yard', 2], ['lab', 9]]], ['lab', [['floor', 0]]], ['floor', []], ['annex', []],
      ]);
      return [leastTravelTime(graph, 'dock', 'lab'), leastTravelTime(graph, 'dock', 'floor'),
        leastTravelTime(graph, 'dock', 'annex'), leastTravelTime(graph, 'dock', 'unknown'),
        leastTravelTime(graph, 'lab', 'lab')];
    })()`,
    expected: [8, 8, null, null, 0],
  },
  'Greedy scheduling with the earliest finishing interval': {
    expression: `[minimumRemovals([[0, 7], [0, 2], [2, 4], [3, 5], [4, 8]]), minimumRemovals([[-1, 0], [0, 2]]), minimumRemovals([])]`,
    expected: [2, 0, 0],
  },
  'Dynamic programming for exact credit totals': {
    expression: `[countCreditCombinations([1, 3, 4], 6), countCreditCombinations([4, 6], 5), countCreditCombinations([], 0), countCreditCombinations([2, 3], 6)]`,
    expected: [4, 0, 1, 2],
  },
};

const lessons = DSA_EXTENDED_TUTORIALS.flatMap(course => course.lessons);

test('each extended DSA lesson has a distinct solution fixture and an explained assessment', () => {
  assert.equal(new Set(lessons.map(lesson => lesson.title)).size, lessons.length);
  assert.equal(Object.keys(cases).length, lessons.length);
  for (const course of DSA_EXTENDED_TUTORIALS) {
    assert.equal(course.quiz.length, course.lessons.length, course.id);
    for (const question of course.quiz) {
      assert.equal(new Set(question.options).size, 4, question.question);
      assert.ok(question.options[question.correct] && question.explanation, question.question);
    }
  }
});

for (const lesson of lessons) {
  test(`DSA tutorial examples and solution agree with ${lesson.title}`, () => {
    const fixture = cases[lesson.title];
    assert.ok(fixture && lesson.expectedOutput && lesson.solution && lesson.complexity);
    const output: string[] = [];
    const console = { log: (...values: unknown[]) => output.push(values.map(String).join(' ')) };
    runInNewContext(lesson.example, { console }, { timeout: 500 });
    assert.equal(output.join('\n'), lesson.expectedOutput);
    const result = runInNewContext(`${lesson.solution}\nJSON.stringify(${fixture.expression})`, {}, { timeout: 500 });
    assert.deepEqual(JSON.parse(result), fixture.expected);
  });
}

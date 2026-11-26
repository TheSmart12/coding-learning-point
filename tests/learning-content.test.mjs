import assert from 'node:assert/strict';
import { test } from 'node:test';
import { format } from 'node:util';
import { runInNewContext } from 'node:vm';
import { require } from 'tsx/cjs/api';

const { COURSES } = require('../src/lib/data.ts', import.meta.url);
const { LEARNING_COURSES } = require('../src/lib/career-courses.ts', import.meta.url);
const { getLesson, getLessonsForDomain, getPublishedLessons } = require('../src/lib/university-lessons.ts', import.meta.url);
const { UNIVERSITY_FOUNDATIONS_PATH } = require('../src/lib/university-programme.ts', import.meta.url);

function codeBlock(content, language) {
  const block = content.match(new RegExp(`^\x60{3}${language}\n([\\s\\S]*?)\n\x60{3}$`, 'm'));
  assert.ok(block, `Expected a fenced ${language} sample`);
  return block[1];
}

test('published University IDs and quiz answer indexes support existing records', () => {
  const publishedIds = getPublishedLessons().map(lesson => lesson.id);
  assert.equal(new Set(publishedIds).size, publishedIds.length);
  for (const [id, domainId, answers] of [
    ['computing-bits-bytes', 'computing-foundations', [1, 2, 1]],
    ['computing-algorithms', 'computing-foundations', [0, 1, 2]],
    ['programming-variables-types', 'programming', [2, 2, 1]],
  ]) {
    assert.ok(publishedIds.includes(id));
    assert.ok(getLessonsForDomain(domainId).some(lesson => lesson.id === id));
    assert.deepEqual(getLesson(id).questions.map(question => question.answer), answers);
  }
});

test('the University path lists the published assessment sequence and links to available practice', () => {
  assert.deepEqual(UNIVERSITY_FOUNDATIONS_PATH.assessedLessonIds, getPublishedLessons().map(lesson => lesson.id));
  for (const id of UNIVERSITY_FOUNDATIONS_PATH.courseIds) {
    assert.ok(LEARNING_COURSES.some(course => course.id === id), `Unknown practice course ${id}`);
  }
});

const examples = {
  'computing-bits-bytes': ['00001101', '13', '1 2'],
  'computing-algorithms': ['4', '-1', '-1'],
  'programming-variables-types': ['12', 'Enter a whole number of seats.', 'Choose between 1 and 40 seats.'],
};

for (const [id, expected] of Object.entries(examples)) {
  test(`the ${id} lesson example produces the documented output`, () => {
    const lesson = getLesson(id);
    assert.ok(lesson);
    const output = [];
    const code = codeBlock(lesson.content, 'js');
    runInNewContext(`"use strict";\n${code}`, {
      TextEncoder,
      console: { log: (...values) => output.push(format(...values)) },
    }, { timeout: 3000, filename: `${id}.js` });
    assert.deepEqual(output, expected);
  });
}

test('the semantic HTML lesson filter hides articles and reports the matching count', () => {
  const course = COURSES.find(course => course.slug === 'frontend-mastery');
  const lesson = course?.modules?.flatMap(module => module.lessons).find(lesson => lesson.id === 'p1-l01');
  assert.ok(lesson);
  assert.equal(lesson.slug, 'semantic-html5-and-document-structure');
  const html = codeBlock(lesson.content, 'html');
  assert.match(html, /<label for="query">[^<]+<\/label>\s*<input id="query" type="search">/);
  assert.match(html, /<p id="workshop-count" role="status">2 workshops shown\.<\/p>/);
  const workshops = [...html.matchAll(/<article>\s*<h3>([^<]+)<\/h3>/g)].map(([, textContent]) => ({
    hidden: false, querySelector: () => ({ textContent }),
  }));
  const search = { hidden: true };
  const status = { textContent: '' };
  const input = {
    value: '',
    addEventListener(event, handler) {
      assert.equal(event, 'input');
      this.update = handler;
    },
  };
  const document = {
    querySelector: selector => ({ '#query': input, '#workshop-count': status, '#workshop-search': search })[selector],
    querySelectorAll: () => workshops,
  };
  const script = html.match(/<script>\s*([\s\S]+?)\s*<\/script>/)?.[1];
  assert.ok(script);
  runInNewContext(script, { document });
  assert.equal(search.hidden, false);
  assert.equal(status.textContent, '2 workshops shown.');

  for (const [query, expectedHidden, expectedStatus] of [
    [' GARDEN ', [true, false], '1 workshop shown.'],
    ['welding', [true, true], '0 workshops shown.'],
    ['', [false, false], '2 workshops shown.'],
  ]) {
    input.value = query;
    input.update();
    assert.deepEqual(workshops.map(workshop => workshop.hidden), expectedHidden);
    assert.equal(status.textContent, expectedStatus);
  }
});

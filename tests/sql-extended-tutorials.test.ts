import assert from 'node:assert/strict';
import test from 'node:test';
import { Client, type QueryArrayResult } from 'pg';
import { FOUNDATION_COURSES } from '../src/lib/foundation-courses';
import { SQL_EXTENDED_TUTORIALS } from '../src/lib/sql-extended-tutorials';

const foundations = FOUNDATION_COURSES.find(course => course.id === 'sql-foundations')!;
const constraintLesson = foundations.lessons[1];
const lessons = [foundations, ...SQL_EXTENDED_TUTORIALS].flatMap(course => course.lessons);

test('SQL tutorials form a progressive sequence with complete worked lessons', () => {
  assert.deepEqual(SQL_EXTENDED_TUTORIALS.map(course => course.id), [
    'postgresql-query-patterns', 'postgresql-data-integrity-performance',
  ]);
  let prerequisite = '/learning/sql-foundations';
  for (const course of SQL_EXTENDED_TUTORIALS) {
    assert.equal(course.prerequisite?.href, prerequisite);
    prerequisite = `/learning/${course.id}`;
    assert.equal(new URL(course.source).hostname, 'www.postgresql.org');
    assert.ok(course.outcomes && course.outcomes.length > 0);
    for (const question of course.quiz) {
      assert.equal(question.options.length, 4);
      assert.ok(question.options[question.correct] && question.explanation);
    }
  }
  assert.equal(foundations.lessons.length, 5);
  assert.equal(lessons.length, 16);
  assert.equal(new Set(lessons.map(lesson => lesson.title)).size, lessons.length);
  for (const lesson of lessons) {
    assert.ok(lesson.expectedOutput && lesson.solution && lesson.exercise.trim() && lesson.solutionHint.trim());
    assert.match(lesson.example, /^BEGIN;\nCREATE TEMP TABLE /);
    assert.match(lesson.example, /\nROLLBACK;$/);
    assert.match(lesson.solution, /^BEGIN;\nCREATE TEMP TABLE /);
    assert.match(lesson.solution, /\nROLLBACK;\n\n-- /);
  }
});

function tabulate(result: QueryArrayResult) {
  return [
    result.fields.map(field => field.name).join(' | '),
    ...result.rows.map(row => row.map(value => value == null ? 'NULL' : String(value)).join(' | ')),
  ].join('\n');
}

const connectionString = process.env.CLP_SQL_TUTORIAL_DATABASE_URL;
test('all example and solution result sets match the published examples on PostgreSQL', { skip: !connectionString }, async (t) => {
  const url = new URL(connectionString!);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname));
  assert.ok(['/clp_sql_tutorials', '/clp_validation'].includes(url.pathname), 'Use an isolated practice database.');

  const client = new Client({ connectionString, connectionTimeoutMillis: 5000, statement_timeout: 5000 });
  await client.connect();
  try {
    async function run(sql: string) {
      try {
        const response = await client.query({ text: sql, rowMode: 'array' });
        const results = Array.isArray(response) ? response as QueryArrayResult[] : [response];
        return results.filter(result => result.command === 'SELECT').map(tabulate).join('\n\n');
      } catch (error) {
        // A failed example may leave an aborted transaction. Roll back before the next subtest.
        await client.query('ROLLBACK');
        throw error;
      }
    }

    async function runConstraintPractice(sql: string) {
      const sets: string[] = [];
      const errors: string[] = [];
      try {
        // The savepoint lesson is run statement by statement so the following rollback can recover.
        const practice = sql.split('\nROLLBACK;')[0];
        for (const statement of practice.split(';').filter(text => text.trim())) {
          if (/^\s*-- (Duplicate key|Foreign key|Score check) \(\d+\)/.test(statement)) {
            await assert.rejects(client.query(statement), (error: unknown) => {
              assert.ok(error instanceof Error && 'code' in error && typeof error.code === 'string');
              errors.push(error.code);
              return true;
            });
            continue;
          }
          const result = await client.query({ text: statement, rowMode: 'array' });
          if (result.command === 'SELECT') sets.push(tabulate(result));
        }
      } finally {
        await client.query('ROLLBACK');
      }
      assert.deepEqual(errors, ['23505', '23503', '23514']);
      return sets.join('\n\n');
    }

    for (const lesson of lessons) {
      await t.test(lesson.title, async () => {
        const expected = lesson.expectedOutput!.replace(/^Final SELECT rows \(the plan text varies\)\n/, '');
        assert.equal(await run(lesson.example), expected);
        const expectedSolution = lesson.solution!.split('ROLLBACK;\n\n')[1].split('\n').map(line => line.slice(3)).join('\n');
        const actualSolution = await (lesson === constraintLesson ? runConstraintPractice : run)(lesson.solution!);
        assert.equal(actualSolution, expectedSolution);
      });
    }
  } finally {
    await client.end();
  }
});

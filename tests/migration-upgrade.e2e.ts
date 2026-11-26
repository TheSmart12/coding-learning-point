import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { Client } from 'pg';

const connection = process.env.CLP_UPGRADE_DATABASE_URL;

test('applying the books migration preserves older learning records', { skip: !connection }, async () => {
  const url = new URL(connection!);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname));
  assert.equal(url.pathname, '/clp_upgrade', 'Use a separate empty loopback upgrade database.');

  const client = new Client({ connectionString: url.href });
  await client.connect();
  try {
    const schema = await client.query("SELECT to_regclass('public.\"User\"') AS existing");
    assert.equal(schema.rows[0].existing, null, 'Upgrade fixture database must be empty.');
    const migrations = (await readdir('prisma/migrations', { withFileTypes: true }))
      .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
    const booksMigration = '20261124120000_book_subscriptions';
    for (const migration of migrations.filter(name => name < booksMigration)) {
      await client.query(await readFile(`prisma/migrations/${migration}/migration.sql`, 'utf8'));
    }
    await client.query(`
      INSERT INTO "User" (id, email, name, password, xp, "updatedAt")
      VALUES ('upgrade-user', 'upgrade@example.test', 'Synthetic learner', 'fixture only', 30, CURRENT_TIMESTAMP);
      INSERT INTO "UniversityLessonProgress" (id, "userId", "lessonKey", completed, "updatedAt")
      VALUES ('upgrade-progress', 'upgrade-user', 'computing-bits-bytes', TRUE, CURRENT_TIMESTAMP);
      INSERT INTO "UniversityQuizAttempt" (id, "userId", "lessonKey", score, total, passed, answers)
      VALUES ('upgrade-attempt', 'upgrade-user', 'computing-bits-bytes', 100, 3, TRUE, '{}');
      INSERT INTO "Certificate" (id, code, "userId", "courseTitle", "recipientName")
      VALUES ('upgrade-certificate', 'CLP-2026-1234', 'upgrade-user', 'Synthetic track', 'Synthetic learner');
    `);
    await client.query(await readFile(`prisma/migrations/${booksMigration}/migration.sql`, 'utf8'));
    const { rows } = await client.query(`
      SELECT u.xp, p."lessonKey", a.passed, c.code FROM "User" u
      JOIN "UniversityLessonProgress" p ON p."userId" = u.id
      JOIN "UniversityQuizAttempt" a ON a."userId" = u.id
      JOIN "Certificate" c ON c."userId" = u.id WHERE u.id = 'upgrade-user'
    `);
    assert.deepEqual(rows, [{ xp: 30, lessonKey: 'computing-bits-bytes', passed: true, code: 'CLP-2026-1234' }]);
    const subscriptions = await client.query('SELECT count(*)::int AS count FROM "BookSubscription"');
    assert.equal(subscriptions.rows[0].count, 0);
  } finally {
    await client.end();
  }
});

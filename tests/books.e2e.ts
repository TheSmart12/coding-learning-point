import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { Client } from 'pg';

const base = process.env.CLP_BOOK_E2E_BASE_URL;
const databaseUrl = process.env.DATABASE_URL;
const chapterPath = '/books/reliable-backend-systems/idempotency-keys';
const previewPath = '/books/reliable-backend-systems/when-a-request-times-out';
const subscriptionsPath = '/api/admin/book-subscriptions';
const chapterText = 'The response can disappear after the work succeeds';

test('book chapter routes honor subscriber grants, expiry and revocation', { skip: !base }, async () => {
  const url = new URL(base!);
  const connection = new URL(databaseUrl ?? 'about:blank');
  const loopback = ['localhost', '127.0.0.1', '[::1]'];
  assert.ok(loopback.includes(url.hostname), 'Use a loopback app server for this write test.');
  assert.ok(loopback.includes(connection.hostname) && connection.pathname === '/clp_validation', 'Use the disposable clp_validation database on loopback.');

  const database = new Client({ connectionString: connection.toString() });
  await database.connect();
  try {
    const password = `local-test-${randomUUID()}`;
    const studentEmail = `books-student-${randomUUID()}@example.test`;
    const adminEmail = `books-admin-${randomUUID()}@example.test`;

    async function post(path: string, body: object, cookie = '', origin = url.origin) {
      return fetch(new URL(path, url), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie },
        body: JSON.stringify(body),
        redirect: 'manual',
      });
    }

    function sessionCookie(response: Response) {
      const cookie = response.headers.getSetCookie().find(header => header.startsWith('clp_session='));
      assert.ok(cookie, 'Auth route should issue the session cookie.');
      return cookie.split(';', 1)[0];
    }

    async function expectChapter(path: string, status: number, containsBody: boolean, cookie = '', marker = chapterText) {
      const response = await fetch(new URL(path, url), { headers: { Cookie: cookie }, redirect: 'manual' });
      assert.equal(response.status, status, path);
      assert.match(response.headers.get('cache-control') ?? '', /no-store/i, path);
      assert.equal((await response.text()).includes(marker), containsBody, `${path} chapter body exposure`);
    }

    const catalogue = await fetch(new URL('/books', url));
    assert.equal(catalogue.status, 200);
    const catalogueHtml = await catalogue.text();
    assert.match(catalogueHtml, /Reliable Backend Systems/);
    assert.ok(!catalogueHtml.includes(chapterText));
    await expectChapter(previewPath, 200, true, '', 'Where did the request stop?');
    await expectChapter(`/api${previewPath}`, 200, true, '', 'Where did the request stop?');
    await expectChapter(chapterPath, 200, false);
    await expectChapter(`/api${chapterPath}`, 401, false);
    await expectChapter('/api/books/reliable-backend-systems/unknown', 404, false);

    const registration = await post('/api/auth/register', { name: 'Book test reader', email: studentEmail, password });
    assert.equal(registration.status, 201);
    const studentCookie = sessionCookie(registration);
    await expectChapter(`/api${chapterPath}`, 403, false, studentCookie);
    assert.equal((await post(subscriptionsPath, { action: 'lookup', email: studentEmail }, studentCookie)).status, 403);

    const adminRegistration = await post('/api/auth/register', { name: 'Book test administrator', email: adminEmail, password });
    assert.equal(adminRegistration.status, 201);
    const promotion = await database.query('UPDATE "User" SET role = $1, "sessionVersion" = "sessionVersion" + 1 WHERE email = $2', ['ADMIN', adminEmail]);
    assert.equal(promotion.rowCount, 1);
    const adminLogin = await post('/api/auth/login', { email: adminEmail, password });
    assert.equal(adminLogin.status, 200);
    const adminCookie = sessionCookie(adminLogin);

    const expiresOn = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    const grant = { action: 'grant', email: studentEmail, expiresOn };
    const rejectedCrossOrigin = await post(subscriptionsPath, grant, adminCookie, 'https://other.example.test');
    assert.equal(rejectedCrossOrigin.status, 403);
    const granted = await post(subscriptionsPath, grant, adminCookie);
    assert.equal(granted.status, 200);
    assert.equal((await granted.json()).subscription.active, true);
    await expectChapter(`/api${chapterPath}`, 200, true, studentCookie);
    await expectChapter(chapterPath, 200, true, studentCookie);
    await expectChapter(`/api${chapterPath}`, 403, false, adminCookie);

    const expiry = await database.query('UPDATE "BookSubscription" SET "expiresAt" = $1 WHERE "userId" = (SELECT id FROM "User" WHERE email = $2)', [new Date('2000-01-01T00:00:00Z'), studentEmail]);
    assert.equal(expiry.rowCount, 1);
    await expectChapter(`/api${chapterPath}`, 403, false, studentCookie);
    assert.equal((await post(subscriptionsPath, grant, adminCookie)).status, 200);

    const revoked = await post(subscriptionsPath, { action: 'revoke', email: studentEmail }, adminCookie);
    assert.equal(revoked.status, 200);
    assert.equal((await revoked.json()).subscription.active, false);
    await expectChapter(`/api${chapterPath}`, 403, false, studentCookie);
    await expectChapter(chapterPath, 200, false, studentCookie);
  } finally {
    await database.end();
  }
});

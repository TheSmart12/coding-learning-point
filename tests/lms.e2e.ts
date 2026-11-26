import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { Client } from 'pg';
import { getPublishedLessons } from '../src/lib/university-lessons';

const baseUrl = process.env.CLP_E2E_BASE_URL;

test('authenticated LMS journeys preserve entitlement, progress and certificate boundaries', { skip: !baseUrl, timeout: 60_000 }, async () => {
  const base = new URL(baseUrl!);
  const databaseUrl = new URL(process.env.DATABASE_URL ?? 'about:blank');
  const loopback = ['127.0.0.1', 'localhost', '[::1]'];
  assert.ok(loopback.includes(base.hostname), 'Use a local app server.');
  assert.ok(loopback.includes(databaseUrl.hostname) && databaseUrl.pathname === '/clp_validation', 'Use a disposable loopback clp_validation database.');

  const database = new Client({ connectionString: databaseUrl.href });
  await database.connect();
  try {
    async function request(path: string, status: number, options: { cookie?: string; body?: object; method?: string } = {}) {
      const { cookie, body, method = body ? 'POST' : 'GET' } = options;
      const headers = new Headers();
      if (cookie) headers.set('Cookie', cookie);
      if (method !== 'GET') headers.set('Origin', base.origin);
      if (body) headers.set('Content-Type', 'application/json');
      const response = await fetch(new URL(path, base), { method, headers, body: body && JSON.stringify(body), redirect: 'manual' });
      assert.equal(response.status, status, `${method} ${path}`);
      return response;
    }

    function sessionCookie(response: Response) {
      const cookie = response.headers.getSetCookie().find(item => item.startsWith('clp_session='));
      assert.ok(cookie, 'Expected an authenticated session cookie.');
      assert.match(cookie, /HttpOnly/i);
      return cookie.split(';', 1)[0];
    }

    async function register(role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN') {
      const email = `journey-${role.toLowerCase()}-${randomUUID()}@example.test`;
      const password = `validation-${randomUUID()}`;
      const response = await request('/api/auth/register', 201, { body: { name: `Validation ${role}`, email, password } });
      const data = await response.json();
      let cookie = sessionCookie(response);
      if (role !== 'STUDENT') {
        const updated = await database.query('UPDATE "User" SET role=$1, "sessionVersion"="sessionVersion"+1 WHERE id=$2', [role, data.user.id]);
        assert.equal(updated.rowCount, 1);
        cookie = sessionCookie(await request('/api/auth/login', 200, { body: { email, password } }));
      }
      return { id: data.user.id as string, cookie };
    }

    await request('/api/health', 200);
    const student = await register('STUDENT');
    const instructor = await register('INSTRUCTOR');
    const admin = await register('ADMIN');
    const learner = { cookie: student.cookie };
    const teacher = { cookie: instructor.cookie };
    await request('/api/instructor/courses', 403, learner);
    await request('/api/admin/overview', 403, teacher);
    await request('/api/admin/overview', 200, { cookie: admin.cookie });

    const title = `Graph Ledger ${randomUUID().slice(0, 8)}`;
    const privateBody = 'Permanent journal entries record debits and credits.';
    const lessonTitle = `${title} Journals`;
    const draft = await request('/api/instructor/courses', 201, {
      ...teacher, body: { title, description: 'A validated instructor catalogue entry.', track: 'BACKEND' },
    });
    const { course } = await draft.json();
    const coursePath = `/api/courses/${course.slug}`;
    await request(coursePath, 404);
    const curriculumPath = `/api/instructor/courses/${course.id}/curriculum`;
    const createdModule = await request(curriculumPath, 201, { ...teacher, body: { kind: 'module', title: 'Journals' } });
    const { module: courseModule } = await createdModule.json();
    const createdLesson = await request(curriculumPath, 201, {
      ...teacher, body: { kind: 'lesson', moduleId: courseModule.id, title: lessonTitle, content: privateBody },
    });
    const { lesson } = await createdLesson.json();
    await request('/api/instructor/courses', 200, { ...teacher, method: 'PATCH', body: { id: course.id, isPublished: true } });
    const catalogue = await (await request('/api/courses', 200)).json();
    const summary = catalogue.courses.find((candidate: { id: string }) => candidate.id === course.id);
    assert.equal(summary.modulesCount, 1);
    assert.equal('modules' in summary || 'rating' in summary, false);

    const searchPath = `/api/search?type=lessons&q=${encodeURIComponent(lessonTitle)}`;
    const publicSearch = await (await request(searchPath, 200)).json();
    assert.equal(publicSearch.partial, undefined);
    assert.equal(publicSearch.results[0]?.href, `/courses/${course.slug}?lesson=${lesson.id}`);

    await database.query('UPDATE "Course" SET "accessPolicy"=$1 WHERE id=$2', ['INDIVIDUAL_PAID', course.id]);
    const locked = await (await request(coursePath, 200, learner)).json();
    assert.equal(locked.accessGranted, false);
    assert.equal(locked.course.modules[0].lessons[0].content, '');
    await request(coursePath, 403, { ...learner, method: 'POST' });
    const lockedSearch = await (await request(searchPath, 200, learner)).json();
    assert.ok(!lockedSearch.results.some((item: { href: string }) => item.href.startsWith(`/courses/${course.slug}`)));

    await database.query('INSERT INTO "CourseEntitlement" (id, "userId", "courseId") VALUES ($1, $2, $3)', [randomUUID(), student.id, course.id]);
    const unlocked = await (await request(coursePath, 200, learner)).json();
    assert.equal(unlocked.course.modules[0].lessons[0].content, privateBody);
    const subscriberSearch = await (await request(searchPath, 200, learner)).json();
    assert.equal(subscriberSearch.results[0]?.href, `/courses/${course.slug}?lesson=${lesson.id}`);
    await request(coursePath, 200, { ...learner, method: 'POST' });
    await Promise.all([1, 2].map(() => request('/api/progress', 200, { ...learner, body: { lessonId: lesson.id, completed: true } })));
    const { rows } = await database.query('SELECT xp FROM "User" WHERE id=$1', [student.id]);
    assert.equal(rows[0].xp, 20, 'Concurrent completion awards course XP once');

    const instituteId = randomUUID();
    await database.query('UPDATE "Course" SET "accessPolicy"=$1 WHERE id=$2', ['INSTITUTE_PREMIUM', course.id]);
    await database.query('UPDATE "CourseEntitlement" SET "isActive"=false WHERE "userId"=$1 AND "courseId"=$2', [student.id, course.id]);
    await database.query('INSERT INTO "Organization" (id, name, slug) VALUES ($1,$2,$3)', [instituteId, 'Validation institute', `validation-${instituteId}`]);
    await database.query('INSERT INTO "OrganizationMembership" (id, "organizationId", "userId") VALUES ($1,$2,$3)', [randomUUID(), instituteId, student.id]);
    await database.query('INSERT INTO "OrganizationCourseGrant" (id, "organizationId", "courseId") VALUES ($1,$2,$3)', [randomUUID(), instituteId, course.id]);
    const instituteSearch = await (await request(searchPath, 200, learner)).json();
    assert.equal(instituteSearch.results[0]?.href, `/courses/${course.slug}?lesson=${lesson.id}`);
    const nonMemberSearch = await (await request(searchPath, 200, teacher)).json();
    assert.ok(!nonMemberSearch.results.some((item: { href: string }) => item.href.startsWith(`/courses/${course.slug}`)));
    await database.query('UPDATE "Organization" SET "isActive"=false WHERE id=$1', [instituteId]);
    const inactiveInstitute = await (await request(coursePath, 200, learner)).json();
    assert.equal(inactiveInstitute.accessGranted, false);

    const lessons = getPublishedLessons();
    const progressPath = (id: string) => `/api/university/lessons/${id}/progress`;
    await request('/api/certificates', 403, { ...learner, method: 'POST' });
    await request(progressPath(lessons[0].id), 403, { ...learner, method: 'POST' });
    for (const lesson of lessons) {
      const answers = Object.fromEntries(lesson.questions.map((question, index) => [index, question.answer]));
      const quiz = await (await request('/api/university/quiz/submit', 200, { ...learner, body: { lessonId: lesson.id, answers } })).json();
      assert.ok(quiz.passed && quiz.correctAnswers.every(Boolean));
      await request(progressPath(lesson.id), 200, { ...learner, method: 'POST' });
    }

    const submission = await (await request('/api/university/assignments', 201, {
      ...learner, body: { lessonId: lessons[0].id, response: 'A documented test response for assignment grading.' },
    })).json();
    const gradePath = `/api/university/assignments/${submission.submission.id}/grade`;
    await request(gradePath, 403, { ...teacher, method: 'PATCH', body: { score: 85 } });
    await request(gradePath, 200, { cookie: admin.cookie, method: 'PATCH', body: { score: 85, feedback: 'Verified explanation.' } });

    const { certificate } = await (await request('/api/certificates', 201, { ...learner, method: 'POST' })).json();
    assert.match(certificate.code, /^CLP-[0-9A-F]{24}$/);
    const repeated = await (await request('/api/certificates', 200, { ...learner, method: 'POST' })).json();
    assert.equal(repeated.certificate.code, certificate.code);
    await request(`/api/certificates/${certificate.code}`, 200);
    await request('/api/auth/logout', 200, { ...learner, method: 'POST' });
  } finally {
    await database.end();
  }
});

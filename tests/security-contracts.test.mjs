import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('course detail GET cannot mutate database', () => {
  const src = read('src/app/api/courses/[slug]/route.ts');
  const get = src.split('export async function GET')[1].split('export async function POST')[0];
  assert.doesNotMatch(get, /prisma\.course\.(create|upsert|update|delete)\s*\(/);
});
test('course enrollment checks origin and premium entitlement', () => {
  const src = read('src/app/api/courses/[slug]/route.ts').split('export async function POST')[1];
  assert.match(src, /hasValidRequestOrigin\(request\)/);
  assert.match(src, /canAccessCourse\(course, session\.id\)/);
});
test('catalogue does not leak unpublished legacy entries or fall back on DB failure', () => {
  const src = read('src/app/api/courses/route.ts');
  assert.match(src, /existingSlugs = new Set\(all\.map/);
  assert.match(src, /all\.filter\(course => course\.isPublished\)/);
  assert.match(src, /COURSES\.filter\(course => !existingSlugs\.has\(course\.slug\)\)/);
  assert.doesNotMatch(src, /rating: true|include:|\.\.\.course/);
  assert.match(src, /status: 503/);
});
test('locked course lesson content is redacted on server', () => {
  const src = read('src/lib/course-access.ts');
  assert.match(src, /content: ''/);
  assert.match(src, /starterCode: null/);
  assert.match(src, /videoUrl: null/);
  assert.match(src, /courseEntitlement\.findUnique/);
});

test('unrecognized course policies fail closed before checking direct entitlements', () => {
  const src = read('src/lib/course-access.ts');
  assert.match(src, /if \(!userId \|\| !isAccessPolicy\(course\.accessPolicy\)\) return false/);
  assert.ok(src.indexOf('!isAccessPolicy(course.accessPolicy)') < src.indexOf('courseEntitlement.findUnique'));
});

test('credential-track quiz questions omit grading material before client rendering', () => {
  const src = read('src/app/university/learn/[lessonId]/page.tsx');
  assert.match(src, /lesson\.questions\.map\(\(\{ prompt, options \}\) => \(\{ prompt, options \}\)\)/);
  assert.match(src, /lesson=\{\{ \.\.\.lesson, questions \}\}/);
});

test('new certificate codes use cryptographic randomness and lookups have a fixed quota scope', () => {
  const issuance = read('src/app/api/certificates/route.ts');
  const verification = read('src/app/api/certificates/[code]/route.ts');
  assert.match(issuance, /randomBytes\(12\)/);
  assert.doesNotMatch(issuance, /Math\.random/);
  assert.match(verification, /checkAuthRateLimit\(request, 'certificate-verification',/);
  assert.ok(verification.indexOf('checkAuthRateLimit(request,') < verification.indexOf('certificate.findUnique'));
  assert.match(verification, /findUnique\(\{ where: \{ code \} \}\)/);
});
test('institute batch membership requires active same-tenant student membership', () => {
  const src = read('src/app/api/admin/institutes/[id]/batches/[batchId]/members/route.ts');
  assert.match(src, /organizationId: id, userId/);
  assert.match(src, /membership\.role !== 'STUDENT'/);
  assert.match(src, /organizationId: id, isActive: true/);
});

test('batch membership rejects inactive institutes and blank user IDs', () => {
  const src = read('src/app/api/admin/institutes/[id]/batches/[batchId]/members/route.ts');
  assert.match(src, /organization: \{ isActive: true \}/);
  assert.match(src, /!userId\.trim\(\)/);
});
test('institute membership rejects blank user IDs', () => {
  const src = read('src/app/api/admin/institutes/[id]/memberships/route.ts');
  assert.match(src, /!userId\.trim\(\)/);
});

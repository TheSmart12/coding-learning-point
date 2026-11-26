// Read-only HTTP smoke test. Requires a running Next.js server; never writes data.
const base = process.env.CLP_BASE_URL || 'http://localhost:3000';
const cases = [
  ['/', 200], ['/courses', 200], ['/university', 200], ['/books', 200],
  ['/verify-certificate', 200], ['/auth/login', 200],
  ['/api/admin/institutes', 403], ['/api/admin/overview', 403],
  ['/api/certificates', 401],
];
if (process.env.CLP_REQUIRE_DATABASE === '1') cases.push(['/api/health', 200]);
let failed = 0;
for (const [path, expected] of cases) {
  try {
    const response = await fetch(new URL(path, base), { redirect: 'manual', headers: { Accept: 'application/json' } });
    const ok = response.status === expected;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${path}: ${response.status} (expected ${expected})`);
    if (!ok) failed++;
  } catch (error) { failed++; console.error(`FAIL ${path}: ${error.message}`); }
}
if (failed) process.exitCode = 1;

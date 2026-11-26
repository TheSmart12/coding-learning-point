const base = process.env.CLP_BASE_URL || 'http://localhost:3000';
let failures = 0;
for (const route of ['/search-index.json', '/api/search?q=oop', '/learning/javascript-foundations', '/learning/python-foundations', '/learning/sql-foundations']) {
  try {
    const response = await fetch(new URL(route, base), { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (route === '/search-index.json') {
      const documents = await response.json();
      if (!Array.isArray(documents) || !documents.some(document => document.href.includes('python-foundations'))) {
        throw new Error('Current learning index missing. Run npm run predev in the updated project.');
      }
      console.log(`PASS public index: ${documents.length} searchable resources`);
    } else if (route.startsWith('/api/search')) {
      const body = await response.json();
      if (!body.success || !body.results?.some(result => result.href.includes('java-oop-foundations'))) {
        throw new Error('OOP results missing');
      }
      console.log(`PASS API search (${body.partial ? 'public resources; database unavailable' : 'full service'})`);
    } else console.log(`PASS ${route}`);
  } catch (error) {
    failures++;
    console.error(`FAIL ${route}: ${error.message}`);
  }
}
if (failures) process.exitCode = 1;

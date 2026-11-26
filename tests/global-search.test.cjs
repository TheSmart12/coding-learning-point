/* eslint-disable @typescript-eslint/no-require-imports -- This CommonJS test installs a require hook for TypeScript sources. */
// Runs against actual CLP source files; no fake search fixtures, network or database needed.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Module=require('node:module');
const ts=require('typescript');
const ROOT=path.join(__dirname,'..');
const originalResolve=Module._resolveFilename;
Module._resolveFilename=function(request,parent,isMain,options){
 if(request.startsWith('@/'))request=path.join(ROOT,'src',request.slice(2));
 return originalResolve.call(this,request,parent,isMain,options);
};
require.extensions['.ts']=function(module,filename){
 const out=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,
   compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true},reportDiagnostics:true});
 const errors=(out.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
 assert.equal(errors.length,0,errors.map(e=>ts.flattenDiagnosticMessageText(e.messageText,'\n')).join('\n'));
 module._compile(out.outputText,filename);
};
const {STATIC_SEARCH_DOCUMENTS:docs, PUBLIC_SEARCH_DOCUMENTS:publicDocs}=require(path.join(ROOT,'src/lib/search-static.ts'));
const {searchDocuments,searchTerms,rankDocument,validateSearchParams}=require(path.join(ROOT,'src/lib/search-core.ts'));

test('search index contains only source-backed documents with unique IDs',()=>{
 assert.ok(docs.length>200);
 assert.equal(new Set(docs.map(d=>d.id)).size,docs.length);
 assert.ok(docs.every(d=>d.title&&d.href.startsWith('/')&&!d.href.startsWith('//')));
});
for(const [query,type,expected] of [
 ['TypeError: Cannot read properties of undefined','errors','/debugging/typeerror-read-properties-undefined'],
 ['Binary Search Dry Run','dry-run','/dry-run?algorithm=binary-search'],
 ['how does recursion work?','all','/study-guides/'],
 ['java developer interviews','all','/learning/'],
 ['what is RAG in Generative AI?','all','/learning/'],
 ['SQL joins','all','/study-guides/'],
 ['oop','all','/learning/java-oop-foundations'],
 ['oops','all','/learning/java-oop-foundations'],
 ['encapsulation','lessons','/learning/java-oop-foundations'],
 ['PySpark','all','/learning/'],
 ['prisma P2002','errors','/debugging/prisma-unique-constraint-p2002'],
 ['binary seach','dry-run','/dry-run?algorithm=binary-search'],
 ])test(`relevant result: ${query}`,()=>{
 const results=searchDocuments(docs,query,type,20);
 assert.ok(results.some(r=>r.href.startsWith(expected)),`Expected ${expected}; got ${results.map(r=>r.href).join(', ')}`);
});
test('legacy course module results link to the matched module', () => {
 const modules = docs.filter(doc => doc.id.startsWith('legacy-module:'));
 assert.ok(modules.length > 0);
 for (const doc of modules) {
   const moduleId = doc.id.split(':')[2];
   assert.equal(new URL(doc.href, 'https://clp.test').searchParams.get('module'), moduleId);
 }
});
test('exact title outranks partial and typo matches',()=>{
 const exact=searchDocuments(docs,'TypeError: Cannot read properties of undefined','errors',20);
 assert.equal(exact[0]?.score,1300);
 assert.ok(rankDocument({id:'x',type:'courses',title:'Binary Search',excerpt:'',href:'/x'},'Binary Search')>
   rankDocument({id:'y',type:'courses',title:'Searching with binary trees',excerpt:'',href:'/y'},'Binary Search'));
});
test('unsupported category, oversized query and limits are rejected',()=>{
 for(const input of ['q=recursion&type=admin','q='+('X'.repeat(141)),'q=hi&limit=100','q=hi&limit=0','q=x&evil=1']){
   assert.equal(validateSearchParams(new URLSearchParams(input)).ok,false,input);
 }
 assert.equal(validateSearchParams(new URLSearchParams('q=recursion&limit=12&type=all')).ok,true);
});
test('aliases and missing queries are deterministic',()=>{
 assert.ok(searchTerms('JS').includes('javascript'));
 assert.ok(searchTerms('DSA').includes('dsa'));
 assert.equal(searchDocuments(docs,'').length,0);
 assert.equal(searchDocuments(docs,'totallynonsensezzzzzzzz').length,0);
});
test('malicious strings are treated as search text, not executable HTML or SQL',()=>{
 assert.doesNotThrow(()=>searchDocuments(docs,"<img src=x onerror=alert(1)> ' OR 1=1 --"));
 assert.doesNotThrow(()=>searchDocuments(docs,'🔐\\%_$?')); 
 const component=fs.readFileSync(path.join(ROOT,'src/components/GlobalSearch.tsx'),'utf8');
 assert.doesNotMatch(component,/dangerouslySetInnerHTML|\.innerHTML\s*=/);
});
test('all indexed destinations have actual CLP page routes',()=>{
 for(const doc of docs){
  const parts=new URL('http://localhost'+doc.href).pathname.split('/').filter(Boolean);
  const exact=path.join(ROOT,'src/app',...parts,'page.tsx');
  const named=path.join(ROOT,'src/app',parts[0]||'','[slug]','page.tsx');
  const namedId=path.join(ROOT,'src/app',parts[0]||'','[id]','page.tsx');
  const university=path.join(ROOT,'src/app/university/learn/[lessonId]/page.tsx');
  const books=path.join(ROOT,'src/app/books/[bookSlug]/[chapterSlug]/page.tsx');
  assert.ok([exact,named,namedId].some(p=>fs.existsSync(p))||(parts[0]==='university'&&fs.existsSync(university))||
    (parts[0]==='books'&&parts.length===3&&fs.existsSync(books)),doc.href);
 }
});
test('DB query has live publication, premium entitlement and tenant grant checks',()=>{
 const sql=fs.readFileSync(path.join(ROOT,'src/lib/search-db.ts'),'utf8');
 assert.match(sql,/"isPublished"=TRUE/);
 for(const marker of ['"CourseEntitlement"','"OrganizationMembership"','"OrganizationCourseGrant"','"isActive"=TRUE','"expiresAt"'])assert.ok(sql.includes(marker),marker);
 assert.match(sql,/\$queryRaw<DbRow\[\]>/);
 assert.doesNotMatch(sql,/\$queryRawUnsafe/);
});
test('API excludes DB-controlled legacy entries during public-resource fallback',()=>{
 const src=fs.readFileSync(path.join(ROOT,'src/app/api/search/route.ts'),'utf8');
 assert.match(src,/searchDatabase/);
 assert.match(src,/searchDocuments\(PUBLIC_SEARCH_DOCUMENTS,/);
 assert.ok(publicDocs.every(doc => !doc.id.startsWith('legacy-')));
 assert.match(src,/partial: true/);
 assert.match(src,/checkAuthRateLimit/);
 assert.match(src,/no-store/);
});

test('search includes the University track and study guide self-checks', () => {
 const university = searchDocuments(publicDocs, 'Software Engineering University Track', 'courses');
 assert.equal(university[0]?.href, '/university');
 const questions = publicDocs.filter(doc => doc.id.startsWith('guide-question:'));
 assert.ok(questions.length > 0);
 assert.ok(questions.every(doc => doc.type === 'problems' && doc.href.endsWith('#self-check') && !doc.body));
});

test('book search exposes only public catalogue metadata', () => {
 const result = searchDocuments(publicDocs, 'idempotency keys', 'books')[0];
 assert.equal(result.href, '/books/reliable-backend-systems/idempotency-keys');
 assert.match(result.excerpt, /^Subscriber chapter/);
 assert.ok(publicDocs.filter(doc => doc.type === 'books').every(doc => doc.body === undefined));
});

test('public browser search recovers from index failure and never calls the API', async () => {
 const {searchPublicResources}=require(path.join(ROOT,'src/lib/search-client.ts'));
 const originalFetch=global.fetch;
 const index=JSON.parse(fs.readFileSync(path.join(ROOT,'public/search-index.json'),'utf8'));
 assert.ok(index.length > 650);
 assert.ok(index.every(doc => !doc.id.startsWith('legacy-')));
 let calls=0;
 global.fetch=async (url) => {
   assert.equal(url,'/search-index.json');
   calls++;
   if(calls===1)return new Response('',{status:503});
   return new Response(JSON.stringify(index),{headers:{'content-type':'application/json'}});
 };
 try {
   await assert.rejects(searchPublicResources('oop','all'));
   const results=await searchPublicResources('oop','all');
   assert.ok(results.some(result=>result.href.includes('java-oop-foundations')));
   const python=await searchPublicResources('python','courses');
   assert.ok(python.some(result=>result.href.includes('python-foundations')));
   assert.equal(calls,2,'successful public index is reused across queries');
 } finally { global.fetch=originalFetch; }
});

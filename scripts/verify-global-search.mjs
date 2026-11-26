// Read-only local endpoint smoke and p95 estimator. No database writes by this script.
const base=(process.argv[2]||'http://localhost:3100').replace(/\/$/,'');
const cases=[
 ['TypeError: Cannot read properties of undefined','errors'],
 ['Binary Search Dry Run','dry-run'],
 ['Java interview','interview'],
 ['SQL joins','all'],
 ['RAG','all'],
 ['PySpark','all'],
];
const durations=[];let failures=0;
for(const [q,type] of cases){
 const url=`${base}/api/search?${new URLSearchParams({q,type,limit:'10'})}`;
 const started=performance.now();
 try{
  const response=await fetch(url,{headers:{accept:'application/json'}});
  const ms=performance.now()-started;durations.push(ms);
  const body=await response.json();
  console.log(`${response.status} ${ms.toFixed(0)}ms ${q} => ${body.results?.length||0} results`);
  if(!response.ok||!body.success)failures++;
 }catch(error){console.error(`FAIL ${q}: ${error.message}`);failures++;}
}
if(durations.length){
 const sorted=durations.sort((a,b)=>a-b);
 const p95=sorted[Math.ceil(sorted.length*.95)-1];
 console.log(`Observed end-to-end p95 (6 sequential requests, not server-side load benchmark): ${p95.toFixed(0)} ms`);
}
if(failures)process.exitCode=1;

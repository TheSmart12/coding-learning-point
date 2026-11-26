// Deterministic teaching engine. This runs the algorithms against the learner's input.
// No eval, no arbitrary code execution and no fabricated traces.
export type LabKey = 'binary-search'|'two-sum'|'bubble-sort'|'kadane'|'sliding-window';
export type TraceRow = { step: number; focus: string; variables: string; explanation: string };
export type TraceResult = { rows: TraceRow[]; result: string; complexity: string; invariant: string };
export type Lab = { id:LabKey; title:string; description:string; defaultInput:string; defaultParam:string; paramName:string; code:string; complexity:string; invariant:string };
export const DRY_RUN_LABS: Lab[] = [
 {id:'binary-search',title:'Binary Search',description:'Find a target index in a sorted array. Returns -1 when absent.',defaultInput:'1, 3, 5, 7, 9, 11',defaultParam:'7',paramName:'Target',code:`function search(a, target) {
  let low = 0, high = a.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (a[mid] === target) return mid;
    if (a[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,complexity:'O(log n) time, O(1) extra space',invariant:'If the target exists, it remains within the inclusive interval [low, high].'},
 {id:'two-sum',title:'Two Sum — Hash Map',description:'Return the first pair of distinct indices found whose values sum to target.',defaultInput:'2, 7, 11, 15',defaultParam:'9',paramName:'Target sum',code:`function twoSum(a, target) {
  const seen = new Map();
  for (let i = 0; i < a.length; i++) {
    const j = seen.get(target - a[i]);
    if (j !== undefined) return [j, i];
    seen.set(a[i], i);
  }
  return null;
}`,complexity:'O(n) average time, O(n) space',invariant:'The map contains indices seen strictly before the current index; an index is never reused.'},
 {id:'bubble-sort',title:'Bubble Sort',description:'Compare adjacent values and swap out-of-order pairs until sorted.',defaultInput:'5, 1, 4, 2',defaultParam:'0',paramName:'(unused)',code:`function bubbleSort(a) {
  a = [...a];
  for (let pass = 0; pass < a.length - 1; pass++) {
    let swapped = false;
    for (let j = 0; j < a.length - 1 - pass; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return a;
}`,complexity:'O(n²) worst time, O(n) copied-array space (O(1) for in-place implementation)',invariant:'After each completed pass, the largest remaining value is at the end of the active interval.'},
 {id:'kadane',title:'Kadane — Maximum Subarray',description:'Find the maximum possible sum of a nonempty contiguous subarray, including all-negative inputs.',defaultInput:'-2, 1, -3, 4, -1, 2, 1, -5, 4',defaultParam:'0',paramName:'(unused)',code:`function maxSubarray(a) {
  let current = a[0], best = a[0];
  for (let i = 1; i < a.length; i++) {
    current = Math.max(a[i], current + a[i]);
    best = Math.max(best, current);
  }
  return best;
}`,complexity:'O(n) time, O(1) extra space',invariant:'current is the maximum subarray sum that must end at the current index.'},
 {id:'sliding-window',title:'Fixed-size Sliding Window',description:'Find the maximum sum among all contiguous windows of size k.',defaultInput:'2, 1, 5, 1, 3, 2',defaultParam:'3',paramName:'Window size k',code:`function maxWindow(a, k) {
  if (!Number.isInteger(k) || k < 1 || k > a.length) throw Error('Invalid k');
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];
  let best = sum;
  for (let i = k; i < a.length; i++) {
    sum += a[i] - a[i - k];
    best = Math.max(best, sum);
  }
  return best;
}`,complexity:'O(n) time, O(1) extra space',invariant:'sum always equals the sum of the current contiguous window of exactly k elements.'},
];
export function parseNumbers(raw:string): number[] {
 const parts = raw.split(',');
 if(parts.length < 1 || parts.length > 16 || parts.some(x=>x.trim()==='')) throw new Error('Enter 1–16 comma-separated integers, e.g. 2, 7, 11');
 const nums=parts.map(x=>Number(x.trim()));
 if(nums.some(n=>!Number.isSafeInteger(n)||Math.abs(n)>10000)) throw new Error('Each value must be an integer between -10000 and 10000.');
 return nums;
}
export function buildTrace(key:LabKey, a:number[], param:number):TraceResult {
 if(!a.length) throw new Error('Enter at least one number.');
 if(!Number.isSafeInteger(param)||Math.abs(param)>100000) throw new Error('Enter an integer parameter between -100000 and 100000.');
 const lab=DRY_RUN_LABS.find(l=>l.id===key)!;
 const rows: TraceRow[]=[];
 const add=(focus:string,variables:string,explanation:string)=>rows.push({step:rows.length+1,focus,variables,explanation});
 let result='';
 switch(key) {
 case 'binary-search':{
   if(a.some((x,i)=>i>0&&a[i-1]>x)) throw new Error('Binary search requires ascending sorted input. Sort the array first.');
   let low=0, high=a.length-1, found=-1;
   while(low<=high){const mid=Math.floor((low+high)/2);const v=a[mid];
     if(v===param){add(`index ${mid}`,`low=${low}, high=${high}, mid=${mid}, value=${v}`,`${v} equals target ${param}; return index ${mid}.`);found=mid;break;}
     if(v<param){add(`index ${mid}`,`low=${low}, high=${high}, mid=${mid}, value=${v}`,`${v} < ${param}; discard indices 0…${mid}; next low=${mid+1}.`);low=mid+1;}
     else {add(`index ${mid}`,`low=${low}, high=${high}, mid=${mid}, value=${v}`,`${v} > ${param}; discard indices ${mid}…${a.length-1}; next high=${mid-1}.`);high=mid-1;}
   }
   if(found<0)add('end',`low=${low}, high=${high}`,'low exceeded high; the target is absent.');
   result=`Returned index: ${found}`;break;
 }
 case 'two-sum':{
   const seen=new Map<number,number>();let pair:null|[number,number]=null;
   for(let i=0;i<a.length;i++){const need=param-a[i];const j=seen.get(need);
     if(j!==undefined){add(`index ${i}`,`value=${a[i]}, need=${need}, seen={${[...seen].map(([v,ix])=>`${v}:${ix}`).join(', ')}}`,`Complement ${need} is at index ${j}; return indices [${j}, ${i}].`);pair=[j,i];break;}
     add(`index ${i}`,`value=${a[i]}, need=${need}, seen={${[...seen].map(([v,ix])=>`${v}:${ix}`).join(', ')}}`,`No earlier complement. Save ${a[i]} → ${i}.`);seen.set(a[i],i);
   }
   if(!pair)add('end',`seen size=${seen.size}`,'No distinct index pair sums to the target.');
   result=pair?`Returned indices: [${pair.join(', ')}]; values: ${a[pair[0]]} + ${a[pair[1]]} = ${param}`:'Returned: null (no pair)';break;
 }
 case 'bubble-sort':{
   const b=[...a];for(let pass=0;pass<b.length-1;pass++){let swapped=false;
     for(let j=0;j<b.length-1-pass;j++){const left=b[j],right=b[j+1];if(left>right){[b[j],b[j+1]]=[b[j+1],b[j]];swapped=true;add(`pass ${pass+1}, compare ${j}/${j+1}`,`left=${left}, right=${right}, a=[${b.join(', ')}]`,'Left value is larger, so swap the pair.');}
       else add(`pass ${pass+1}, compare ${j}/${j+1}`,`left=${left}, right=${right}, a=[${b.join(', ')}]`,'Already ordered; no swap.');}
     if(!swapped){add(`pass ${pass+1}`,'swapped=false','No swaps this pass; array is sorted; stop early.');break;}
   }result=`Sorted array: [${b.join(', ')}]`;break;
 }
 case 'kadane':{
   let current=a[0],best=a[0];add('index 0',`current=${current}, best=${best}`,'Initialize both sums to the first value, which also works for negative-only input.');
   for(let i=1;i<a.length;i++){const extended=current+a[i];const start=a[i];current=Math.max(start,extended);best=Math.max(best,current);add(`index ${i}`,`value=${a[i]}, restart=${start}, extend=${extended}, current=${current}, best=${best}`,current===start?'Starting a new subarray is at least as good as extending the previous one.':'Extending the prior subarray is better than starting anew.');}
   result=`Maximum contiguous subarray sum: ${best}`;break;
 }
 case 'sliding-window':{
   const k=param;if(k<1||k>a.length)throw new Error('Window size k must be between 1 and the array length.');
   let sum=0;for(let i=0;i<k;i++){sum+=a[i];add(`initial index ${i}`,`added=${a[i]}, running sum=${sum}`,'Build the first complete k-element window.');}
   let best=sum;add(`window [0…${k-1}]`,`sum=${sum}, best=${best}`,'The initial window is now ready.');
   for(let i=k;i<a.length;i++){const outgoing=a[i-k],incoming=a[i];sum+=incoming-outgoing;best=Math.max(best,sum);add(`window [${i-k+1}…${i}]`,`out=${outgoing}, in=${incoming}, sum=${sum}, best=${best}`,'Slide right: subtract the departed value and add the incoming value.');}
   result=`Maximum size-${k} window sum: ${best}`;break;
 }
 }
 return {rows,result,complexity:lab.complexity,invariant:lab.invariant};
}

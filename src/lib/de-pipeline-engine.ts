// CLP deterministic, browser-local ETL teaching engine. Not a cloud pipeline or a measurement of production systems.
export type ETLStep = { index:number; stage:'Parse'|'Validate'|'Deduplicate'|'Aggregate'; description:string; input?:string; outcome:'accepted'|'rejected'|'replaced'|'stale'|'info' };
export type ValidOrder = { orderId:string; region:string; amountCents:number; updatedAt:string; sourceRow:number };
export type RegionTotal = { region:string; orders:number; totalCents:number };
export type PipelineResult = {
  inputRows:number;
  validRows:number;
  rejectedRows:number;
  supersededVersions:number;
  latestOrders:ValidOrder[];
  totals:RegionTotal[];
  steps:ETLStep[];
};

const REQUIRED = ['order_id','region','amount','updated_at'] as const;
const INPUT_LIMIT = 30000;
const ROW_LIMIT = 200;

// RFC-4180-style field reader: handles quoted comma, escaped quotes and CRLF. No external CSV library or remote upload.
export function parseCsvCells(text:string):string[][] {
  if(text.length>INPUT_LIMIT) throw Error('CSV limit is 30,000 characters for this browser lab.');
  const rows:string[][]=[];
  let row:string[]=[];
  let field='';
  let quoted=false;
  let justClosed=false;
  for(let i=0;i<text.length;i++) {
    const ch=text[i];
    if(quoted) {
      if(ch==='"') {
        if(text[i+1]==='"') {field+='"'; i++;}
        else {quoted=false;justClosed=true;}
      } else field+=ch;
      continue;
    }
    if(ch==='"') {
      if(field.length!==0 || justClosed) throw Error('Malformed CSV: unexpected quote near character '+(i+1));
      quoted=true;
    } else if(ch===',') {
      row.push(field);field='';justClosed=false;
    } else if(ch==='\n' || ch==='\r') {
      if(ch==='\r'&&text[i+1]==='\n')i++;
      row.push(field);
      if(row.some(value=>value.trim()!=='')) rows.push(row);
      row=[];field='';justClosed=false;
    } else if(justClosed && ch!==' ' && ch!=='\t') {
      throw Error('Malformed CSV: characters after a closing quote');
    } else if(!justClosed || ch===' ' || ch==='\t') {field+=ch;}
  }
  if(quoted) throw Error('Malformed CSV: unclosed quoted field');
  row.push(field);
  if(row.some(value=>value.trim()!==''))rows.push(row);
  if(rows.length>ROW_LIMIT+1) throw Error('The lab accepts at most '+ROW_LIMIT+' data rows.');
  return rows;
}
function utcTimestamp(raw:string):string|null {
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(raw))return null;
  const ms=Date.parse(raw);
  if(!Number.isFinite(ms))return null;
  return new Date(ms).toISOString().replace('.000Z','Z')===raw?raw:null;
}
function moneyCents(raw:string):number|null {
  if(!/^\d+(?:\.\d{1,2})?$/.test(raw))return null;
  const [major,minor='']=raw.split('.');
  const cents=Number(major)*100+Number(minor.padEnd(2,'0'));
  return Number.isSafeInteger(cents)&&cents>=0&&cents<=100000000000?cents:null;
}
export function formatCents(cents:number):string {return (cents/100).toFixed(2);}
export function runDataPipeline(text:string):PipelineResult {
  const cells=parseCsvCells(text);
  if(!cells.length)throw Error('Enter CSV containing a header and order records.');
  const header=cells[0].map(c=>c.trim().toLowerCase());
  if(new Set(header).size!==header.length)throw Error('Duplicate column names are not allowed.');
  for(const c of REQUIRED) if(!header.includes(c))throw Error('Missing required CSV column: '+c);
  const steps:ETLStep[]=[];
  const log=(stage:ETLStep['stage'],description:string,outcome:ETLStep['outcome'],input?:string)=>steps.push({index:steps.length+1,stage,description,outcome,input});
  const latest=new Map<string,ValidOrder>();
  let validRows=0,rejectedRows=0,supersededVersions=0;
  log('Parse','Found '+Math.max(0,cells.length-1)+' input records and all required columns.','info');
  for(let i=1;i<cells.length;i++) {
    const fields=cells[i];
    const sourceRow=i+1;
    const data=Object.fromEntries(header.map((c,j)=>[c,(fields[j]||'').trim()])) as Record<string,string>;
    if(fields.length!==header.length) {
      rejectedRows++;log('Validate','Row '+sourceRow+': expected '+header.length+' cells but received '+fields.length+'.','rejected');continue;
    }
    const orderId=data.order_id;
    const region=data.region.toLowerCase();
    const cents=moneyCents(data.amount);
    const stamp=utcTimestamp(data.updated_at);
    const why=!orderId?'missing order_id':orderId.length>80?'order_id exceeds 80 characters':!region?'missing region':region.length>50?'region exceeds 50 characters':cents===null?'invalid nonnegative amount (up to 2 decimals)':!stamp?'timestamp must be valid UTC YYYY-MM-DDTHH:mm:ssZ':null;
    if(why) {rejectedRows++;log('Validate','Row '+sourceRow+': rejected — '+why+'.','rejected');continue;}
    // TS narrowing: previous validation ensures both variables are present.
    if(cents===null||stamp===null)throw Error('Internal validation mismatch');
    validRows++;
    const next:ValidOrder={orderId,region,amountCents:cents,updatedAt:stamp,sourceRow};
    const old=latest.get(orderId);
    if(!old) {latest.set(orderId,next);log('Deduplicate','Row '+sourceRow+': first valid version of '+orderId+'; store '+formatCents(cents)+' in '+region+'.','accepted');}
    else if(stamp>old.updatedAt || (stamp===old.updatedAt&&sourceRow>old.sourceRow)) {
      latest.set(orderId,next);supersededVersions++;
      log('Deduplicate','Row '+sourceRow+': replace '+orderId+' because timestamp is newer (or equal with later row). Previous version from row '+old.sourceRow+' is superseded.','replaced');
    } else {supersededVersions++;log('Deduplicate','Row '+sourceRow+': older version of '+orderId+' ignored; kept row '+old.sourceRow+'.','stale');}
  }
  const latestOrders=[...latest.values()].sort((a,b)=>a.orderId.localeCompare(b.orderId));
  const aggregate=new Map<string,{region:string;orders:number;totalCents:number}>();
  for(const item of latestOrders) {
    const prev=aggregate.get(item.region)||{region:item.region,orders:0,totalCents:0};
    prev.orders++;
    prev.totalCents+=item.amountCents;
    aggregate.set(item.region,prev);
    log('Aggregate','Add '+item.orderId+' ('+formatCents(item.amountCents)+') to '+item.region+'; running region sum '+formatCents(prev.totalCents)+'.','info');
  }
  const totals=[...aggregate.values()].sort((a,b)=>a.region.localeCompare(b.region));
  log('Aggregate','Reconciliation: '+(cells.length-1)+' input = '+validRows+' valid + '+rejectedRows+' rejected; '+validRows+' valid = '+latestOrders.length+' unique + '+supersededVersions+' superseded.','info');
  return {inputRows:cells.length-1,validRows,rejectedRows,supersededVersions,latestOrders,totals,steps};
}

export const SAMPLE_ORDER_CSV = `order_id,region,amount,updated_at
ord-001,North,120.50,2026-11-10T10:00:00Z
ord-002,South,80.00,2026-11-10T10:01:00Z
ord-001,North,130.25,2026-11-10T10:10:00Z
ord-003,"North, Metro",15.50,2026-11-10T10:12:00Z
ord-004,East,not-a-number,2026-11-10T10:14:00Z`;

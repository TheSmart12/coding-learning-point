/** Shared deterministic lexical retrieval. No hidden AI calls and no fake records. */
export const SEARCH_CATEGORIES = ['all', 'courses', 'lessons', 'books', 'problems', 'errors', 'roadmaps', 'interview', 'dry-run'] as const;
export type SearchCategory = (typeof SEARCH_CATEGORIES)[number];
export type SearchResultType = Exclude<SearchCategory, 'all'>;
export type SearchDocument = {
  id: string;
  type: SearchResultType;
  title: string;
  excerpt: string;
  href: string;
  keywords?: string;
  body?: string;
};
export type SearchResult = Pick<SearchDocument, 'id'|'type'|'title'|'excerpt'|'href'> & { score: number };

// Expansions reflect standard programming aliases; not generated guesses.
const ALIASES: Record<string, string> = {
  js: 'javascript', ts: 'typescript', dsa: 'data structures algorithms',
  rag: 'retrieval augmented generation', llm: 'large language model',
  llms: 'large language models', genai: 'generative ai',
  ai: 'artificial intelligence', oops: 'object oriented programming',
  oop: 'object oriented programming', dbms: 'database',
  py: 'python', k8s: 'kubernetes', etl: 'extract transform load',
  de: 'data engineering', cdc: 'change data capture',
};
const STOP_WORDS = new Set(['the','a','an','is','are','was','were','to','of','in','on','for','with','and','or','i','me','my','please','explain','what','why','when','how','does','do','can','could','would','should','tell','about','show','give','example','examples','using','work','works','prepare','preparation','learn','understand']);

export function normalizeSearch(raw: string): string {
  return raw.normalize('NFKC').toLowerCase().replace(/[_/\\]+/g,' ')
    .replace(/[^\p{L}\p{N}+#.\s:-]/gu, ' ').replace(/\s+/g,' ').trim();
}
export function searchTerms(raw: string): string[] {
  const normalized = normalizeSearch(raw).replace(/[:.]/g, ' ');
  const result: string[] = [];
  for (const token of normalized.split(/\s+/)) {
    if (!token || STOP_WORDS.has(token)) continue;
    const singular = token.endsWith('ies') && token.length>5 ? token.slice(0,-3)+'y' :
      token.endsWith('s') && token.length>5 && !token.endsWith('ss') ? token.slice(0,-1) : token;
    const expanded = ALIASES[singular] || singular;
    // Multiword aliases are alternatives, not mandatory AND terms.
    const items = expanded.includes(' ') ? [singular] : [expanded];
    for (const item of items) {
      if (item && !STOP_WORDS.has(item) && !result.includes(item)) result.push(item);
    }
  }
  return result.slice(0, 12);
}
function editDistanceAtMost(a: string, b: string, ceiling: number): number {
  if (Math.abs(a.length-b.length) > ceiling) return ceiling+1;
  const prev = Array.from({length:b.length+1},(_,i)=>i);
  for (let i=1;i<=a.length;i++) {
    const current = [i]; let min = i;
    for(let j=1;j<=b.length;j++) {
      current[j] = Math.min(current[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      if(current[j]<min)min=current[j];
    }
    if(min>ceiling)return ceiling+1;
    for(let j=0;j<current.length;j++)prev[j]=current[j];
  }
  return prev[b.length];
}
function hasTerm(haystack: string, term: string): boolean {
  if(term.length>3)return haystack.includes(term);
  return haystack.split(/[^\p{L}\p{N}+#]+/u).includes(term);
}
function isTypo(term: string, words: string[]): boolean {
  if (term.length<4) return false;
  const budget=term.length>=8?2:1;
  return words.some(word=>Math.abs(word.length-term.length)<=budget && editDistanceAtMost(term,word,budget)<=budget);
}
/** Rank titles before descriptions/body; fuzzy is strictly the final fallback. */
export function rankDocument(doc: SearchDocument, rawQuery: string): number {
  const query = normalizeSearch(rawQuery);
  const tokens = searchTerms(rawQuery);
  if (!query || !tokens.length) return 0;
  const title = normalizeSearch(doc.title);
  const keywords = normalizeSearch(doc.keywords||'');
  const excerpt = normalizeSearch(doc.excerpt);
  const body = normalizeSearch(doc.body||'');
  const combined = [title,keywords,excerpt,body].join(' ');
  const expected = Math.max(1,Math.ceil(tokens.length*0.65));
  const hits=tokens.filter(t=>hasTerm(combined,t));
  const allFound = hits.length>=expected;
  const titleWords=title.split(/\s+/);
  const keywordWords=keywords.split(/\s+/);
  const queryFromTerms=tokens.join(' ');
  if(title===query || title===queryFromTerms) return 1300;
  if(doc.type==='errors' && (title.includes(query) || excerpt.includes(query)))return 1180;
  if(title.startsWith(query) || title.startsWith(queryFromTerms))return 1010;
  if(title.includes(query) || title.includes(queryFromTerms))return 880;
  if(keywords.split(/\s*[,;|]\s*/).includes(query) || keywords.includes(queryFromTerms))return 720;
  if(allFound) {
    const titleHits=tokens.filter(t=>hasTerm(title,t)).length;
    const keywordHits=tokens.filter(t=>hasTerm(keywords,t)).length;
    const bodyHits=tokens.filter(t=>hasTerm(body,t)).length;
    return 300 + titleHits*82 + keywordHits*45 + (bodyHits?15:0) + hits.length*3;
  }
  // One typo only; never let misspelled partials outrank a proper title match.
  if(tokens.length===1 && (isTypo(tokens[0],titleWords) || isTypo(tokens[0],keywordWords)))return 90;
  if(tokens.length>1){
    const exact=tokens.filter(t=>hasTerm(title,t)||hasTerm(keywords,t));
    const absent=tokens.filter(t=>!hasTerm(title,t)&&!hasTerm(keywords,t));
    if(exact.length>=tokens.length-1&&absent.length===1&&
      (isTypo(absent[0],titleWords)||isTypo(absent[0],keywordWords)))return 115;
  }
  return 0;
}

export function excerptFor(doc: SearchDocument, query: string): string {
  const text=(doc.body||doc.excerpt).replace(/\s+/g,' ').trim();
  if(!text)return doc.excerpt.slice(0,200);
  const lowered=text.toLowerCase();
  const match=searchTerms(query).find(term=>lowered.includes(term));
  const index=match?lowered.indexOf(match):0;
  const start=Math.max(0,index-38);
  const end=Math.min(text.length,start+190);
  return (start?'…':'')+text.slice(start,end)+(end<text.length?'…':'');
}
export function searchDocuments(documents: readonly SearchDocument[], raw: string, type: SearchCategory='all', limit=10): SearchResult[] {
  const query=raw.trim();if(!query || !searchTerms(query).length)return [];
  const expanded = normalizeSearch(query).split(/\s+/).map(term => ALIASES[term] || term).join(' ');
  return documents.filter(d=>type==='all'||d.type===type).map(doc=>({doc,score:Math.max(rankDocument(doc,query),expanded===normalizeSearch(query)?0:rankDocument(doc,expanded))}))
    .filter(item=>item.score>0)
    .sort((a,b)=>b.score-a.score||a.doc.title.localeCompare(b.doc.title))
    .slice(0,Math.min(30,Math.max(1,limit)))
    .map(({doc,score})=>({id:doc.id,type:doc.type,title:doc.title,excerpt:excerptFor(doc,query),href:doc.href,score}));
}
export function validateSearchParams(params: URLSearchParams): {ok:true;q:string;type:SearchCategory;limit:number}|{ok:false;error:string} {
  const q=params.get('q')||'';
  const type=params.get('type')||'all';
  const limitRaw=params.get('limit')||'10';
  if(q.length>140)return {ok:false,error:'Search query cannot exceed 140 characters.'};
  if(!SEARCH_CATEGORIES.includes(type as SearchCategory))return {ok:false,error:'Invalid search category.'};
  if(!/^\d{1,2}$/.test(limitRaw)||Number(limitRaw)<1||Number(limitRaw)>20)return {ok:false,error:'Limit must be 1–20.'};
  if([...params.keys()].some(key=>!['q','type','limit'].includes(key)))return {ok:false,error:'Unsupported query parameter.'};
  if([...params.keys()].length>4)return {ok:false,error:'Too many query parameters.'};
  return {ok:true,q:q.trim(),type:type as SearchCategory,limit:Number(limitRaw)};
}

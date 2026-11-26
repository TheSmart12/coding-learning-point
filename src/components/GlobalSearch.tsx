'use client';
import {useCallback,useEffect,useId,useRef,useState,type KeyboardEvent as ReactKeyboardEvent} from 'react';
import Link from 'next/link';
import {ArrowRight,BookOpen,LibraryBig,BriefcaseBusiness,Braces,Bug,Command,Compass,FileCode2,LoaderCircle,Search,Terminal,X} from 'lucide-react';
import {searchTerms,type SearchCategory,type SearchResult} from '@/lib/search-core';

import {searchPublicResources} from '@/lib/search-client';

type SearchResponse={success:boolean;results?:SearchResult[];error?:string;notice?:string};
const FILTERS:{value:SearchCategory;label:string}[]=[
 {value:'all',label:'All'}, {value:'courses',label:'Courses'}, {value:'lessons',label:'Lessons'},
 {value:'books',label:'Books'}, {value:'problems',label:'Problems'}, {value:'errors',label:'Errors'},
 {value:'roadmaps',label:'Roadmaps'}, {value:'interview',label:'Interview Prep'},
 {value:'dry-run',label:'Dry Run'},
];
const ICONS={courses:BookOpen,lessons:FileCode2,books:LibraryBig,problems:Braces,errors:Bug,roadmaps:Compass,interview:BriefcaseBusiness,'dry-run':Terminal};

function Highlight({text,query}:{text:string;query:string}){
 const terms=searchTerms(query).filter(t=>t.length>1).sort((a,b)=>b.length-a.length).slice(0,8);
 if(!terms.length)return <>{text}</>;
 const matches=new RegExp(`(${terms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})`,'gi');
 return <>{text.split(matches).map((part,i)=>terms.includes(part.toLowerCase())?<mark key={i}>{part}</mark>:<span key={i}>{part}</span>)}</>;
}

export default function GlobalSearch(){
 const [open,setOpen]=useState(false);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState<SearchCategory>('all');
 const [results,setResults]=useState<SearchResult[]>([]);
 const [resolvedKey,setResolvedKey]=useState('');
 const queryKey=`${query.trim()}|${filter}`;
 const [status,setStatus]=useState<'idle'|'loading'|'ready'|'error'>('idle');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [retry,setRetry]=useState(0);
 const [active,setActive]=useState(0);
 const freshResults=status==='ready' && resolvedKey===queryKey;
 const inputRef=useRef<HTMLInputElement>(null);
 const modalRef=useRef<HTMLDivElement>(null);
 const openerRef=useRef<HTMLButtonElement>(null);
 const id=useId();
 const close=useCallback(()=>{setOpen(false);openerRef.current?.focus();},[]);

 useEffect(()=>{
   function onShortcut(event:KeyboardEvent){
     if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
       event.preventDefault();if(open){close();}else{setOpen(true);}
     }
   }
   document.addEventListener('keydown',onShortcut);
   return ()=>document.removeEventListener('keydown',onShortcut);
 },[open,close]);
 useEffect(()=>{
   if(!open)return;
   const previousOverflow=document.body.style.overflow;
   document.body.style.overflow='hidden';
   requestAnimationFrame(()=>inputRef.current?.focus());
   function keyTrap(event:KeyboardEvent){
     if(event.key==='Escape'){event.preventDefault();close();return;}
     if(event.key!=='Tab'||!modalRef.current)return;
     const focusable=[...modalRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled])')];
     if(!focusable.length)return;
     const first=focusable[0],last=focusable[focusable.length-1];
     if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
     else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
   }
   document.addEventListener('keydown',keyTrap);
   return ()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',keyTrap);};
 },[open,close]);
 useEffect(()=>{
   if(!open)return;
   const controller=new AbortController();
   const timeout=setTimeout(async()=>{
     if(query.trim().length<2){setResults([]);setResolvedKey('');setStatus('idle');setError('');return;}
     setStatus('loading');setError('');setNotice('');
     const key = `${query.trim()}|${filter}`;
     let publicResults: SearchResult[] | null = null;
     const showResults = (items: SearchResult[]) => {
       if(controller.signal.aborted)return;
       setResults(items);setResolvedKey(key);setActive(0);setStatus('ready');
     };
     // Independent public index gives useful results even if the API is slow or down.
     const publicSearch = searchPublicResources(query.trim(), filter).then(items => {
       publicResults = items;
       showResults(items);
     }).catch(() => {});
     try {
       const params=new URLSearchParams({q:query.trim(),type:filter,limit:'12'});
       const response=await fetch(`/api/search?${params}`,{
         signal:AbortSignal.any([controller.signal,AbortSignal.timeout(4000)]),cache:'no-store'
       });
       const payload: SearchResponse=await response.json();
       if(!response.ok||!payload?.success||!Array.isArray(payload.results))throw Error('Search service unavailable.');
       await publicSearch;
       if(controller.signal.aborted)return;
       showResults(payload.results);
       setNotice(payload.notice || '');
     } catch {
       await publicSearch;
       if(controller.signal.aborted)return;
       if(publicResults!==null){
         showResults(publicResults);
         setNotice('Public learning resources are available. Account course search is temporarily unavailable.');
       } else {
         setResults([]);setStatus('error');
         setError('Could not load search. Check your connection and try again.');
       }
     }
   },190);
   return ()=>{clearTimeout(timeout);controller.abort();};
 },[open,query,filter,retry]);
 function onInputKey(event:ReactKeyboardEvent<HTMLInputElement>){
   if(event.key==='ArrowDown'){event.preventDefault();setActive(i=>Math.min(results.length-1,Math.max(0,i+1)));}
   if(event.key==='ArrowUp'){event.preventDefault();setActive(i=>Math.max(0,i-1));}
   if(event.key==='Enter'&&freshResults&&results.length>0){event.preventDefault();window.location.assign(results[Math.min(active,results.length-1)].href);close();}
 }
 return <>
   <button type="button" ref={openerRef} className="clp-search-trigger" onClick={()=>setOpen(true)} aria-label="Search CodingLearningPoint" title="Search (Ctrl+K)">
     <Search size={18}/><span className="clp-search-trigger-text">Search anything…</span><kbd>⌘ K</kbd>
   </button>
   {open&&<div className="clp-search-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)close();}}>
     <div className="clp-search-dialog" role="dialog" aria-modal="true" aria-label="Search CodingLearningPoint" ref={modalRef}>
       <div className="clp-search-head"><Search size={21} aria-hidden="true"/>
         <input ref={inputRef} type="search" maxLength={120} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={onInputKey}
           aria-label="Search courses, lessons, errors and roadmaps" aria-controls={`${id}-results`} aria-activedescendant={freshResults&&results.length?`${id}-item-${active}`:undefined}
           placeholder="Search recursion, SQL joins, TypeError, RAG…" spellCheck={false} autoComplete="off"/>
         <button type="button" className="clp-search-close" onClick={close} aria-label="Close search"><X size={21}/></button></div>
       <div className="clp-search-filters" role="group" aria-label="Filter results by type">{FILTERS.map(item=><button type="button" key={item.value}
         className={item.value===filter?'selected':''} aria-pressed={filter===item.value} onClick={()=>{setFilter(item.value);setActive(0);}}>{item.label}</button>)}</div>
       <div className="clp-search-results" id={`${id}-results`} aria-live="polite">
         {query.trim().length<2&&<div className="clp-search-info"><Search size={26}/><strong>Find real CLP learning content</strong><p>Type at least 2 characters. Try “binary search dry run”, “Java interview”, “SQL joins” or “TypeError”.</p></div>}
         {(status==='loading'||(query.trim().length>=2&&status==='ready'&&!freshResults))&&query.trim().length>=2&&<div className="clp-search-info" role="status"><LoaderCircle size={23} className="clp-search-spin"/><p>Searching published and authorized content…</p></div>}
         {status==='error'&&<div className="clp-search-info" role="alert"><Bug size={24}/><strong>Search unavailable</strong><p>{error}</p><button type="button" onClick={()=>setRetry(value=>value+1)}>Try again</button></div>}
         {freshResults&&notice&&<p role="status" className="clp-search-info">{notice}</p>}
         {freshResults&&results.length===0&&<div className="clp-search-info"><Search size={24}/><strong>No matching content</strong><p>We could not find a real CLP resource for this query. Try a shorter keyword or another category.</p></div>}
         {freshResults&&results.length>0&&<ul className="clp-search-list" role="listbox" aria-label="Matching search results">
           {results.map((result,index)=>{const Icon=ICONS[result.type];return <li key={result.id} id={`${id}-item-${index}`} role="option" aria-selected={active===index}
             className={active===index?'active':''} onMouseEnter={()=>setActive(index)}>
             <Link href={result.href} onClick={close} className="clp-search-result" tabIndex={0}>
               <span className="clp-search-result-icon"><Icon size={18}/></span>
               <span className="clp-search-result-main"><span className="clp-search-result-label">{result.type.replace('-', ' ')}</span>
                 <strong><Highlight text={result.title} query={query}/></strong>
                 <small><Highlight text={result.excerpt} query={query}/></small></span>
               <ArrowRight size={16} className="clp-search-arrow"/>
             </Link></li>})}</ul>}
       </div>
       <div className="clp-search-footer"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Open</span><span><kbd>Esc</kbd> Close</span><span className="clp-search-brand"><Command size={13}/> CLP Search</span></div>
     </div>
   </div>}
 </>;
}

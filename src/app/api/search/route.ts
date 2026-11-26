import { NextResponse } from 'next/server';
import { COURSES } from '@/lib/data';
import { SEARCH_CATEGORIES, searchDocuments, validateSearchParams,
  type SearchResult } from '@/lib/search-core';
import { PUBLIC_SEARCH_DOCUMENTS, STATIC_SEARCH_DOCUMENTS } from '@/lib/search-static';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const HEADERS={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};

export async function GET(request:Request){
  const params=validateSearchParams(new URL(request.url).searchParams);
  if(!params.ok)return NextResponse.json({success:false,error:params.error},{status:400,headers:HEADERS});
  if(!params.q)return NextResponse.json({success:true,results:[] as SearchResult[],categories:SEARCH_CATEGORIES},{headers:HEADERS});
  try{
    const [{checkAuthRateLimit}, {getAuthenticatedSession}, {searchDatabase}] = await Promise.all([
      import('@/lib/rate-limit'), import('@/lib/session'), import('@/lib/search-db'),
    ]);
    // Constant identity: never let arbitrary search queries bypass the IP-scoped limiter.
    const quota=await checkAuthRateLimit(request,'public-search',90,60_000);
    if(!quota.allowed)return NextResponse.json({success:false,error:'Too many search requests. Try again shortly.'},
      {status:429,headers:{...HEADERS,'Retry-After':String(quota.retryAfter||60)}});
    const session=await getAuthenticatedSession();
    const { results: database, shadowed } = await searchDatabase(params.q, params.type, params.limit,
      session?.id ?? null, COURSES.map(course => course.slug));
    const docs=STATIC_SEARCH_DOCUMENTS.filter(d=>{
      if(!d.id.startsWith('legacy-'))return true;
      const slug=d.id.split(':')[1];
      return !shadowed.has(slug);
    });
    const staticResults=searchDocuments(docs,params.q,params.type,Math.min(params.limit*3,30));
    const unique=new Map<string,SearchResult>();
    for(const item of [...database,...staticResults]){
      const key=`${item.type}:${item.href}:${item.title.toLowerCase()}`;
      const previous=unique.get(key);
      if(!previous||previous.score<item.score)unique.set(key,item);
    }
    const results=[...unique.values()].sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title)).slice(0,params.limit);
    return NextResponse.json({success:true,query:params.q,results,categories:SEARCH_CATEGORIES},{headers:HEADERS});
  }catch(error){
    console.error('Global search service failed:',error);
    // Standalone public learning pages remain available without the database.
    // Legacy course visibility is DB-controlled, so exclude every legacy document.
    const results = searchDocuments(PUBLIC_SEARCH_DOCUMENTS, params.q, params.type, params.limit);
    return NextResponse.json({
      success: true, query: params.q, results, categories: SEARCH_CATEGORIES,
      partial: true, notice: 'Showing public learning resources. Account and database course search is temporarily unavailable.',
    }, {headers: HEADERS});
  }
}

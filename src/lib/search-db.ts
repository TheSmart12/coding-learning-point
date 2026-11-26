import { Prisma } from '../../generated/prisma/client';
import { prisma } from '@/lib/db';
import { normalizeSearch, searchTerms, type SearchCategory, type SearchResult } from '@/lib/search-core';

type DbRow={source:string;id:string;title:string;excerpt:string;slug:string;courseId:string;lessonId:string|null;moduleId:string|null;score:number};
let trigramEnabled: boolean|undefined;

async function hasTrigram(): Promise<boolean>{
  if(typeof trigramEnabled==='boolean')return trigramEnabled;
  const rows=await prisma.$queryRaw<Array<{enabled:boolean}>>`SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname='pg_trgm') AS enabled`;
  trigramEnabled=!!rows[0]?.enabled;
  return trigramEnabled;
}

/** Existing entitlement semantics, enforced before rows are selected or excerpts returned. */
export function accessibleCourseSql(userId: string|null): Prisma.Sql {
  return Prisma.sql`(c."accessPolicy" = 'PUBLIC_FREE' OR (
    ${userId}::text IS NOT NULL AND (
      (c."accessPolicy" IN ('INDIVIDUAL_PAID','INSTITUTE_PREMIUM') AND EXISTS (
        SELECT 1 FROM "CourseEntitlement" e WHERE e."courseId"=c.id
        AND e."userId"=${userId} AND e."isActive"=TRUE
        AND (e."expiresAt" IS NULL OR e."expiresAt">NOW())))
      OR (c."accessPolicy"='INSTITUTE_PREMIUM' AND EXISTS(
        SELECT 1 FROM "OrganizationMembership" mem
        JOIN "Organization" org ON org.id=mem."organizationId"
        JOIN "OrganizationCourseGrant" course_grant ON course_grant."organizationId"=org.id
        WHERE mem."userId"=${userId} AND mem."isActive"=TRUE
          AND org."isActive"=TRUE AND course_grant."courseId"=c.id AND course_grant."isActive"=TRUE
      ))
    )
  ))`;
}

export async function searchDatabase(rawQuery: string, type: SearchCategory, limit: number, userId: string|null, legacySlugs: string[]) {
  const empty = { results: [] as SearchResult[], shadowed: new Set<string>() };
  if (type !== 'all' && type !== 'courses' && type !== 'lessons') return empty;
  const tokens=searchTerms(rawQuery);
  if(!tokens.length)return empty;
  const needle=tokens.join(' ').slice(0,120);
  const needlePhrase=normalizeSearch(rawQuery).slice(0,120);
  const like=`%${needle}%`;
  const prefix=`${needle}%`;
  const allowed=accessibleCourseSql(userId);
  const trigram=await hasTrigram();
  const titleSearch=Prisma.sql`websearch_to_tsquery('english',${needle})`;
  const sources:Prisma.Sql[]=[];
  const commonCourseMatch=trigram?Prisma.sql`OR c."title" % ${needle}`:Prisma.empty;
  const commonModuleMatch=trigram?Prisma.sql`OR m."title" % ${needle}`:Prisma.empty;
  const commonLessonMatch=trigram?Prisma.sql`OR l."title" % ${needle}`:Prisma.empty;
  if(type==='all'||type==='courses'){
    sources.push(Prisma.sql`SELECT 'courses'::text AS source, c.id, c."title" AS title,
      left(c."description",900) AS excerpt,c.slug,c.id AS "courseId",
      NULL::text AS "lessonId",NULL::text AS "moduleId",
      (CASE WHEN lower(c.title)=lower(${needlePhrase}) THEN 1300
            WHEN lower(c.title)=lower(${needle}) THEN 1290
            WHEN c.title ILIKE ${prefix} THEN 1010
            WHEN c.title ILIKE ${like} THEN 880
            WHEN to_tsvector('english',coalesce(c.title,'')||' '||coalesce(c.description,'')) @@ ${titleSearch}
              THEN 345 + ts_rank_cd(to_tsvector('english',coalesce(c.title,'')||' '||coalesce(c.description,'')),${titleSearch})*100
            ELSE 90 END)::float8 AS score
      FROM "Course" c WHERE c."isPublished"=TRUE AND ${allowed}
      AND (c.title ILIKE ${like} OR to_tsvector('english',coalesce(c.title,'')||' '||coalesce(c.description,'')) @@ ${titleSearch} ${commonCourseMatch})`);
  }
  if(type==='all'||type==='lessons'){
    sources.push(Prisma.sql`SELECT 'modules'::text AS source,m.id,m.title,
      left(c.title||' · Course module',900) AS excerpt,c.slug,c.id AS "courseId",
      NULL::text AS "lessonId",m.id AS "moduleId",
      (CASE WHEN lower(m.title)=lower(${needlePhrase}) THEN 1300
            WHEN lower(m.title)=lower(${needle}) THEN 1290
            WHEN m.title ILIKE ${prefix} THEN 1010
            WHEN m.title ILIKE ${like} THEN 880
            WHEN to_tsvector('english',coalesce(m.title,'')) @@ ${titleSearch} THEN 350
            ELSE 90 END)::float8 AS score
      FROM "Module" m JOIN "Course" c ON c.id=m."courseId"
      WHERE c."isPublished"=TRUE AND ${allowed}
      AND (m.title ILIKE ${like} OR to_tsvector('english',coalesce(m.title,'')) @@ ${titleSearch} ${commonModuleMatch})`);
    sources.push(Prisma.sql`SELECT 'lessons'::text AS source,l.id,l.title,
      left(l.content,1500) AS excerpt,c.slug,c.id AS "courseId",
      l.id AS "lessonId",m.id AS "moduleId",
      (CASE WHEN lower(l.title)=lower(${needlePhrase}) THEN 1300
            WHEN lower(l.title)=lower(${needle}) THEN 1290
            WHEN l.title ILIKE ${prefix} THEN 1010
            WHEN l.title ILIKE ${like} THEN 880
            WHEN to_tsvector('english',coalesce(l.title,'')||' '||coalesce(l.content,'')) @@ ${titleSearch} THEN
              285 + ts_rank_cd(to_tsvector('english',coalesce(l.title,'')||' '||coalesce(l.content,'')),${titleSearch})*75
            ELSE 90 END)::float8 AS score
      FROM "Lesson" l JOIN "Module" m ON m.id=l."moduleId"
      JOIN "Course" c ON c.id=m."courseId"
      WHERE c."isPublished"=TRUE AND ${allowed}
      AND (l.title ILIKE ${like} OR to_tsvector('english',coalesce(l.title,'')||' '||coalesce(l.content,'')) @@ ${titleSearch} ${commonLessonMatch})`);
  }
  const union=Prisma.join(sources,' UNION ALL ');
  const query=Prisma.sql`SELECT * FROM (${union}) matched ORDER BY score DESC,title ASC,id ASC LIMIT ${Math.min(35,limit*2)}`;
  // Read live results and their legacy replacements at the same publication snapshot.
  const [rows, knownCourses] = await prisma.$transaction([
    prisma.$queryRaw<DbRow[]>(query),
    prisma.course.findMany({ where: { slug: { in: legacySlugs } }, select: { slug: true } }),
  ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  const results: SearchResult[] = rows.map(row=>{
    const href=`/courses/${encodeURIComponent(row.slug)}`+
      (row.lessonId?`?lesson=${encodeURIComponent(row.lessonId)}`:row.moduleId?`?module=${encodeURIComponent(row.moduleId)}`:'');
    return {id:`db:${row.source}:${row.id}`,type:row.source==='courses'?'courses':'lessons',
      title:row.title,excerpt:(row.excerpt||'').replace(/\s+/g,' ').slice(0,210),
      href,score:Math.round(row.score)};
  });
  return { results, shadowed: new Set(knownCourses.map(course => course.slug)) };
}

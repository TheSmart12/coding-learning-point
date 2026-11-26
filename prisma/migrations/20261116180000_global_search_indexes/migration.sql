-- Additive CLP global search indexes; no data rewrite, destructive DDL or search sync table.
-- Take a current PostgreSQL backup and test this on staging first.
-- Extension creation requires database privileges; the API still works lexically if not yet applied.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Expression indexes are maintained automatically by PostgreSQL whenever a row changes.
CREATE INDEX IF NOT EXISTS "Course_clp_search_fts_idx" ON "Course"
  USING GIN (to_tsvector('english', coalesce("title",'') || ' ' || coalesce("description",'')));
CREATE INDEX IF NOT EXISTS "Course_clp_search_title_trgm_idx" ON "Course"
  USING GIN ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Module_clp_search_fts_idx" ON "Module"
  USING GIN (to_tsvector('english', coalesce("title",'')));
CREATE INDEX IF NOT EXISTS "Module_clp_search_title_trgm_idx" ON "Module"
  USING GIN ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Lesson_clp_search_fts_idx" ON "Lesson"
  USING GIN (to_tsvector('english', coalesce("title",'') || ' ' || coalesce("content",'')));
CREATE INDEX IF NOT EXISTS "Lesson_clp_search_title_trgm_idx" ON "Lesson"
  USING GIN ("title" gin_trgm_ops);

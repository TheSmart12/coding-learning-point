import "dotenv/config";
import Database from "better-sqlite3";
import { Pool } from "pg";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const TABLE_ORDER = [
  "User",
  "Course",
  "Module",
  "Lesson",
  "Quiz",
  "Question",
  "Project",
  "Assignment",
  "Enrollment",
  "LessonProgress",
  "QuizAttempt",
  "Bookmark",
  "Certificate",
  "UniversityLessonProgress",
  "UniversityQuizAttempt",
  "AssignmentSubmission",
];

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required.`);
  return value;
}

function sqliteFilePath(url: string): string {
  if (!url.startsWith("file:")) throw new Error("SQLITE_SOURCE_URL must use file:<path> format.");
  const raw = decodeURIComponent(url.slice(5).split("?")[0]);
  if (!raw) throw new Error("SQLITE_SOURCE_URL does not contain a file path.");
  return path.resolve(process.cwd(), raw);
}

function quoteIdent(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

async function main() {
  if (required("CONFIRM_POSTGRES_IMPORT") !== "YES") {
    throw new Error('Safety stop: set CONFIRM_POSTGRES_IMPORT="YES" only after reviewing the target database and backup plan.');
  }
  const sqlitePath = sqliteFilePath(required("SQLITE_SOURCE_URL"));
  const postgresUrl = required("DATABASE_URL");
  if (!postgresUrl.startsWith("postgres://") && !postgresUrl.startsWith("postgresql://")) {
    throw new Error("DATABASE_URL must be a PostgreSQL connection string.");
  }

  const source = new Database(sqlitePath, { readonly: true, fileMustExist: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.resolve(process.cwd(), "backups");
  await mkdir(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `sqlite-pre-postgres-${timestamp}.db`);
  // SQLite's online backup API includes committed WAL content and is safer than copying the DB file.
  await source.backup(backupPath);
  const backupDb = new Database(backupPath, { readonly: true, fileMustExist: true });
  try {
    const integrity = backupDb.pragma("integrity_check") as Array<{ integrity_check: string }>;
    if (integrity.length !== 1 || integrity[0].integrity_check !== "ok") {
      throw new Error("SQLite backup integrity check failed; import stopped before touching PostgreSQL.");
    }
  } finally {
    backupDb.close();
  }

  const sourceTables = new Set((source.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as Array<{name:string}>).map(x => x.name));
  const pool = new Pool({ connectionString: postgresUrl, max: 1, ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: true } : undefined });
  const client = await pool.connect();
  try {
    const pgTablesResult = await client.query("SELECT tablename FROM pg_tables WHERE schemaname = current_schema()");
    const pgTables = new Set(pgTablesResult.rows.map((x: {tablename:string}) => x.tablename));
    const missingSource = TABLE_ORDER.filter(t => !sourceTables.has(t));
    if (missingSource.length) throw new Error(`SQLite source is missing expected application tables; refusing partial import: ${missingSource.join(", ")}`);
    const tables = TABLE_ORDER;
    const unexpected = [...sourceTables].filter(t => !TABLE_ORDER.includes(t));
    if (unexpected.length) throw new Error(`Unmapped SQLite tables found; refusing partial import: ${unexpected.join(", ")}`);
    const missing = tables.filter(t => !pgTables.has(t));
    if (missing.length) throw new Error(`PostgreSQL schema is not ready. Run prisma db push first. Missing tables: ${missing.join(", ")}`);

    for (const table of tables) {
      const count = await client.query(`SELECT count(*)::bigint AS n FROM ${quoteIdent(table)}`);
      if (BigInt(count.rows[0].n) !== 0n) throw new Error(`Target table ${table} is not empty. Import aborted; no target rows were changed.`);
    }

    await client.query("BEGIN");
    const report: Array<{table:string; rows:number}> = [];
    for (const table of tables) {
      const sourceColumns = source.prepare(`PRAGMA table_info(${quoteIdent(table)})`).all() as Array<{name:string; type:string}>;
      const targetColumnsResult = await client.query(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = $1 ORDER BY ordinal_position", [table]
      );
      const targetColumns = new Map<string,string>(targetColumnsResult.rows.map((x: {column_name:string; data_type:string}) => [x.column_name, x.data_type]));
      const missingColumns = sourceColumns.filter(c => !targetColumns.has(c.name));
      if (missingColumns.length) throw new Error(`${table} has SQLite columns absent from PostgreSQL: ${missingColumns.map(c=>c.name).join(", ")}`);
      const rows = source.prepare(`SELECT * FROM ${quoteIdent(table)}`).all() as Array<Record<string, unknown>>;
      if (!rows.length) { report.push({table,rows:0}); continue; }
      const columns = sourceColumns.map(c => c.name);
      const insertSql = `INSERT INTO ${quoteIdent(table)} (${columns.map(quoteIdent).join(",")}) VALUES (${columns.map((_,i)=>`$${i+1}`).join(",")})`;
      for (const row of rows) {
        const values = columns.map(name => {
          const value = row[name];
          if (value === null || value === undefined) return null;
          const pgType = targetColumns.get(name);
          if (pgType === "boolean") return value === true || value === 1 || value === "1";
          if (pgType === "timestamp without time zone" || pgType === "timestamp with time zone") {
            if (value instanceof Date) return value;
            if (typeof value === "number") return new Date(value);
            if (typeof value === "string") {
              const asNumber = Number(value);
              return Number.isFinite(asNumber) && value.trim() !== "" ? new Date(asNumber) : new Date(value);
            }
          }
          return value;
        });
        await client.query(insertSql, values);
      }
      report.push({table,rows:rows.length});
    }
    const verified: Array<{table:string; source:number; target:number}> = [];
    for (const item of report) {
      const sourceCount = Number((source.prepare(`SELECT count(*) AS n FROM ${quoteIdent(item.table)}`).get() as {n:number}).n);
      const targetCount = Number((await client.query(`SELECT count(*)::bigint AS n FROM ${quoteIdent(item.table)}`)).rows[0].n);
      verified.push({table:item.table,source:sourceCount,target:targetCount});
      if (sourceCount !== targetCount) throw new Error(`Row-count verification failed for ${item.table}: SQLite=${sourceCount}, PostgreSQL=${targetCount}`);
    }
    await client.query("COMMIT");
    console.log(JSON.stringify({status:"success",backupPath,tables:verified},null,2));
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    throw error;
  } finally {
    client.release();
    await pool.end();
    source.close();
  }
}

main().catch(error => { console.error("SQLite -> PostgreSQL import failed:", error); process.exitCode = 1; });

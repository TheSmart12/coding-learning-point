/** Original, verified debugging explanations. Code samples reproduce the stated issue. */
export type DebuggingArticle={
  slug:string;title:string;category:string;summary:string;cause:string;fix:string;
  broken:string;corrected:string;dryRun:string[];check:string;
};
export const DEBUGGING_ARTICLES:DebuggingArticle[]=[
  {
    slug:'typeerror-read-properties-undefined',
    title:'TypeError: Cannot read properties of undefined',category:'JavaScript runtime',
    summary:'A property is read on a value that is undefined, often after a missing array element, failed lookup or an unexpected API response.',
    cause:'The expression before the dot has the value undefined. Accessing .name or .map requires an object or array, not undefined.',
    broken:'const users = [{name: "Asha"}];\nconsole.log(users[2].name); // TypeError',
    corrected:'const users = [{name: "Asha"}];\nconst user = users[2];\nconsole.log(user?.name ?? "User not found");',
    dryRun:['users contains one entry at index 0.', 'users[2] evaluates to undefined because index 2 does not exist.', 'Trying to read undefined.name throws a TypeError.', 'Optional chaining returns undefined instead, and ?? supplies the fallback string.'],
    fix:'Check the actual data shape and asynchronous loading state. If the object is optional, use optional chaining (?.) and an appropriate fallback (??). If it is required, validate it and return a clear error.',
    check:'Try changing users[2] to users[0]. Then remove the optional chaining and compare outcomes.'
  },
  {
    slug:'referenceerror-not-defined',title:'ReferenceError: variable is not defined',category:'JavaScript runtime',
    summary:'A JavaScript identifier has no binding in the current scope; a typo or a missing declaration often causes it.',
    cause:'JavaScript resolves names through local and enclosing scopes. If it cannot find a declaration for a name, it throws ReferenceError.',
    broken:'const totalCount = 4;\nconsole.log(totalCnt); // ReferenceError',
    corrected:'const totalCount = 4;\nconsole.log(totalCount); // 4',
    dryRun:['totalCount is declared and initialized to 4.', 'The expression totalCnt is looked up in scope.', 'No binding named totalCnt exists, so execution throws ReferenceError.', 'Correct spelling resolves the declared variable.'],
    fix:'Check spelling, import/export names, and block scope. Ensure the variable exists in the scope where it is read.',
    check:'Declare a let variable inside an if block, then try to reference it outside and explain the scope rule.'
  },
  {
    slug:'prisma-unique-constraint-p2002',title:'Prisma P2002: Unique constraint failed',category:'Prisma and PostgreSQL',
    summary:'A database insert or update violates a unique key, such as a duplicate user email or a repeated course slug.',
    cause:'PostgreSQL rejects a second row that conflicts with an existing UNIQUE constraint. In Prisma this is surfaced as a known request error with code P2002.',
    broken:'// Email is already present in the users table.\nawait prisma.user.create({data:{email: "taken@example.test",name:"Test",password:"..."}});',
    corrected:'import { Prisma } from "@prisma/client";\ntry {\n  await prisma.user.create({data: validatedInput});\n} catch (error) {\n  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {\n    return {error: "Account already exists"};\n  }\n  throw error;\n}',
    dryRun:['The first unique email insert succeeds.', 'The next insert attempts the same email.', 'PostgreSQL unique index detects the conflict and rejects the write.', 'Prisma raises P2002; catch it and return a safe, user-facing response.'],
    fix:'Keep database uniqueness constraints. Handle P2002 as an expected conflict, or use an upsert when it matches the business rule. Avoid read-then-insert as the only duplicate check: concurrent requests can race.',
    check:'Write a test making two concurrent requests with the same unique slug; verify the final row count is one.'
  },
  {
    slug:'postgresql-relation-does-not-exist',title:'PostgreSQL: relation does not exist (42P01)',category:'SQL and migrations',
    summary:'A referenced table or view cannot be found in the current schema/search_path, or the name uses the wrong case.',
    cause:'PostgreSQL folds unquoted identifiers to lowercase, while quoted identifiers retain exact case. The target migration may also be missing.',
    broken:'-- If the real table was created with a quoted capitalized name:\nSELECT * FROM User;',
    corrected:'-- Prisma-created table often has exact quoted model name:\nSELECT * FROM "User";\n-- Also inspect schema/table existence in pg_catalog before changing code.',
    dryRun:['Unquoted User becomes user when PostgreSQL resolves the identifier.', 'A table named exactly "User" will not match lowercase user.', 'The lookup fails with SQLSTATE 42P01.', 'Correct quoting or applying the correct migration resolves the missing relation.'],
    fix:'Verify DATABASE_URL, current_schema(), table names, quoted casing and migration history. Do not guess by running destructive schema synchronization against production.',
    check:'Compare SELECT from an unquoted mixed-case table name with its correctly quoted equivalent in a disposable database.'
  },
  {
    slug:'nextjs-hydration-mismatch',title:'Next.js hydration mismatch: server HTML differs from client',category:'React and Next.js',
    summary:'React cannot reconcile the HTML that the server rendered with the client’s first render.',
    cause:'Rendering Date.now(), Math.random(), browser-only state or locale-dependent data directly in server/client shared markup can produce different initial output.',
    broken:'export default function Timestamp(){\n  return <span>{Date.now()}</span>;\n}',
    corrected:'"use client";\nimport { useEffect, useState } from "react";\nexport default function Timestamp(){\n  const [time,setTime]=useState<string>("");\n  useEffect(()=>{setTime(new Date().toISOString());},[]);\n  return <span>{time || "Loading time…"}</span>;\n}',
    dryRun:['Server renders one millisecond timestamp.', 'Browser renders again later with a different timestamp.', 'React detects the text mismatch during hydration.', 'Start with stable markup, then update browser-only time after mount.'],
    fix:'Make the first server and browser render deterministic. Read browser-only information in effects, or fetch time-dependent server data explicitly and pass it as props.',
    check:'Render a static ISO timestamp prop and verify server and client initial content is identical.'
  }
];

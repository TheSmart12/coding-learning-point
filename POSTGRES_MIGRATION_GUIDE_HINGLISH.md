# CodingLearningPoint: SQLite se PostgreSQL migration

## Safety rules

- `codinglearningpoint_phase9_completed.zip` original baseline ko edit/overwrite nahi kiya gaya.
- PostgreSQL target database empty hona chahiye. Import script kisi bhi non-empty target table par stop karegi.
- Script import se pehle SQLite Online Backup API se timestamped backup banati hai (`backups/`).
- Import ek PostgreSQL transaction mein hota hai. Error par transaction rollback hota hai.
- IDs, existing columns, relationships, password hashes, quiz attempts, progress, certificates aur timestamps copy kiye jaate hain. Source SQLite file ko modify/delete nahi kiya jaata.
- `.env`, live database, production credentials aur live deployment is source bundle mein shamil nahi hain.

## 1. PostgreSQL start karein

Docker Desktop installed/running ho, phir PowerShell mein project folder se:

```powershell
$env:POSTGRES_PASSWORD = "use-a-long-random-local-password"
docker compose -f docker-compose.postgres.yml up -d
```

Agar local PostgreSQL pehle se installed hai to Docker step skip kar sakte hain.

## 2. Local `.env` banayein

`.env.example` ko copy karke `.env` banayein. `DATABASE_URL` mein apne PostgreSQL credentials set karein. `SQLITE_SOURCE_URL` ko existing SQLite file ke exact path par point karein.

Example only:

```env
DATABASE_URL="postgresql://clp_user:YOUR_PASSWORD@localhost:5432/codinglearningpoint?schema=public"
SQLITE_SOURCE_URL="file:./dev.db"
CONFIRM_POSTGRES_IMPORT="NO"
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters-long"
NODE_ENV="development"
```

`file:./dev.db` sirf tab use karein jab `dev.db` project root mein ho. Agar file `prisma/dev.db` mein hai to `file:./prisma/dev.db` use karein. Pehle exact SQLite file aur uska size/location confirm karein.

## 3. Dependencies aur PostgreSQL schema

```powershell
npm install
npm run db:generate
npm run db:push
```

`db:push` sirf configured PostgreSQL target par schema create/update karega. Is project mein koi `migrate reset`, `db push --force-reset`, ya SQLite database par write command nahi chalani hai. PostgreSQL target database dedicated aur empty rakhein.

## 4. Import se pehle check

- `.env` ka `DATABASE_URL` PostgreSQL hi ho.
- `SQLITE_SOURCE_URL` correct existing SQLite database ko point kare.
- PostgreSQL target mein app data tables empty hon.
- SQLite database ka separate manual backup bhi bana lena recommended hai.

Phir PowerShell:

```powershell
$env:CONFIRM_POSTGRES_IMPORT = "YES"
npm run db:import-sqlite
```

Script output mein backup path aur har table ke SQLite/PostgreSQL row counts aayenge. Sab counts equal hone chahiye. Script successful hone ke baad hi app ko PostgreSQL ke saath run karein.

## 5. Rollback

- Original SQLite DB untouched rahegi; rollback ke liye old release/config mein SQLite adapter aur purana `DATABASE_URL=file:...` restore karna hoga.
- PostgreSQL import fail hone par transaction rollback hota hai. Target ko manually clear karne ki zaroorat nahi honi chahiye; failure ke baad counts inspect karein.
- PostgreSQL import successful ho gaya ho aur app cutover se pehle rollback chahiye, to old SQLite release/config par wapas jaayein. SQLite file ko delete na karein.
- Cutover ke baad PostgreSQL par naye writes hone lag jaayen to SQLite par simply switch back karne se woh naye writes lost dikh sakte hain. Aise rollback ke liye reverse data sync/reconciliation plan zaroori hai.

## 6. Post-import validation

1. Script ke row counts equal hon.
2. App login, user roles, enrollment, lesson progress, quiz attempts, certificates aur instructor/admin workflows validate karein.
3. `npx tsc --noEmit` aur `npm run build` run karein.
4. Browser/E2E tests final review phase mein chalayein.

## Current implementation boundary

Yeh migration utility existing SQLite database ko PostgreSQL mein copy karne ke liye hai. Is workspace mein actual user `.env`, local SQLite database aur PostgreSQL server credentials nahi mile; isliye actual import/cutover abhi run nahi hua. Import script ko pehle real DB backup par rehearsal karna zaroori hai. DateTime representation aur actual schema drift ki final confirmation rehearsal ke dauran hogi.

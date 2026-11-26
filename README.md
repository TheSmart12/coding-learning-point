# Coding Learning Point

Coding Learning Point is a Next.js App Router application for self-paced programming courses, the University track, instructor-authored course material and premium books. It uses React, TypeScript, Tailwind CSS and PostgreSQL through Prisma.

## Run locally

Use Node.js 22 and npm 12. Copy `.env.example` to `.env`, set a private local `DATABASE_URL` and generate a local `JWT_SECRET`. For the bundled PostgreSQL Compose service, set `POSTGRES_PASSWORD` and use the same password in the local URL.

```bash
npm ci
docker compose -f docker-compose.postgres.yml up -d
npm run db:generate
npx prisma migrate deploy
npm run dev
```

Open [Coding Learning Point](http://localhost:3000). Register a learner account through the app. The checked-in learning catalogue and preview chapter are available immediately.

## Verify changes

```bash
npm run typecheck
npm run lint
npm test
npx prisma validate
npm run build
```

See the [deployment guide](DEPLOYMENT_GUIDE.md) for database verification, HTTP checks, and rollback. See [project status](PROJECT_STATUS.md) for delivered scope and release gates.

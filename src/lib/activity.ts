import { prisma } from '@/lib/db';

/** Update a user's daily learning streak once per UTC calendar day. */
export async function recordUserActivity(userId: string): Promise<void> {
  const now = new Date();

  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  await prisma.$executeRaw`
    UPDATE "User"
    SET
      "streak" = CASE
        WHEN "lastActiveDate" >= ${yesterday}
          AND "lastActiveDate" < ${today}
        THEN "streak" + 1
        ELSE 1
      END,
      "lastActiveDate" = ${now},
      "updatedAt" = ${now}
    WHERE
      "id" = ${userId}
      AND (
        "lastActiveDate" IS NULL
        OR "lastActiveDate" < ${today}
      )
  `;
}

type Subscription = { expiresAt: Date; revokedAt: Date | null };

export function hasActiveBookSubscription(subscription: Subscription | null, now = new Date()) {
  return Boolean(subscription && subscription.revokedAt === null && subscription.expiresAt > now);
}

/** Access through a calendar date ends at midnight UTC at the start of the next day. */
export function parseBookAccessEnd(value: unknown, now = new Date()): Date | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;

  date.setUTCDate(date.getUTCDate() + 1);
  if (date <= now || date.getUTCFullYear() > 9999) return null;
  return date;
}

import 'server-only';

export const RETRIES_CHAPTER = `## The response can disappear after the work succeeds

A student asks the platform to reserve a workshop seat. The server commits the reservation. The connection drops before the student receives the confirmation. A retry should recover that confirmation and leave exactly one reservation. Without an identifier for the original request, the server cannot tell a retry apart from a new request.

A client generates a fresh idempotency key for each new operation and sends the same key on its retries. The server scopes this key to the authenticated account and operation. It records a fingerprint of the validated request and the result. A repeated key with matching input returns the recorded result. A repeated key with different input returns a conflict so the client can correct its request.

## Run the decision logic

Save the example as \`reservation-retry.mjs\` and run \`node reservation-retry.mjs\`. It uses an in-memory store so you can inspect the decisions in one process. The next section shows which steps must happen in a durable transaction in a deployed service.

\`\`\`js
import { createHash } from 'node:crypto';
const requests = new Map();
let nextReservation = 1;
function reserveSeat(accountId, key, workshopId) {
  const scope = JSON.stringify([accountId, 'reserve-seat', key]);
  const fingerprint = createHash('sha256')
    .update(JSON.stringify({ workshopId }))
    .digest('hex');
  const previous = requests.get(scope);
  if (previous) {
    if (previous.fingerprint !== fingerprint) {
      return { status: 409, body: { error: 'Key already used with different input' } };
    }
    return previous.result;
  }
  const result = { status: 201, body: { reservationId: nextReservation++ } };
  requests.set(scope, { fingerprint, result });
  return result;
}
const first = reserveSeat('account-A', 'request-1', 'workshop-7');
const replay = reserveSeat('account-A', 'request-1', 'workshop-7');
const conflict = reserveSeat('account-A', 'request-1', 'workshop-9');
const other = reserveSeat('account-B', 'request-1', 'workshop-7');
for (const result of [first, replay, conflict, other]) {
  console.log(result.status, result.body.reservationId ?? result.body.error);
}
\`\`\`

The output is:

\`\`\`text
201 1
201 1
409 Key already used with different input
201 2
\`\`\`

The replay recovers reservation 1. Account B can use the same key because it has a separate scope. In a web handler, derive the account from a verified session. Validate and authorize the request before consulting stored responses, and fingerprint all fields that affect the reservation. Serialize the validated fields in a fixed order so equivalent requests produce the same fingerprint.

## Put the claim and reservation in one transaction

1. Create an idempotency table with a unique constraint on account ID, operation and key. Include the fingerprint, response status, response body and a creation timestamp.
2. Start a transaction at PostgreSQL's Read Committed isolation level. Attempt an insert with \`ON CONFLICT DO NOTHING RETURNING\`. The transaction that receives the inserted row owns the request.
3. The owner writes the reservation and records its response in the claimed row before committing. If a database error rolls back the transaction, the claim and reservation roll back together.
4. If the insert returns no row, use a separate SELECT in the same transaction to load the committed record. Under Read Committed, this next statement sees an updated snapshot. Compare the fingerprint and return the saved status and body on a match, or 409 on a mismatch. If cleanup removed the record between the statements, roll back and retry the claim with a bounded retry policy.
5. Deliver the response after the transaction commits. A retry after a lost HTTP response can then read the committed result. Keep records at least through the retry window promised to clients. Use a permanent business constraint when the operation must also be unique across different keys or after the retry window.

## Common mistakes

- Reading for a key and then inserting without a unique constraint. Multiple workers can both see an empty result.
- Choosing a new key after a timeout. The original operation may already have committed, and a new key starts a new operation.
- Calling an external provider inside the transaction and assuming rollback undoes the call. For reliable follow-up such as sending confirmation email, commit an outbox entry with the reservation. Design delivery to tolerate repeated attempts using a stable event ID and provider deduplication where available.
- Treating idempotency as a replacement for capacity checks. Enforce the workshop capacity rule within the same transaction using a concurrency-safe database operation.

## Practice and verify

Implement the reservation and idempotency tables in a disposable PostgreSQL database. Write an integration test using two independent database connections. Start requests with the same account, key and workshop while both connections are active. Assert that the database contains one reservation for that request and both responses carry the same reservation ID. Send the same key for a different workshop and verify that the result is 409 and the row count stays the same.

For the failure test, let the first operation commit and deliberately discard its returned response. Retry with the original key. The saved status and reservation ID should match the committed record. Then force rollback before the claim is committed and verify that a retry creates a reservation once. A passing test should query the database as well as inspect the response.`;

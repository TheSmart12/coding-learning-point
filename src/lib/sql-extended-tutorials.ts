import type { LearningCourse, LearningLesson } from './career-courses';

type WorkedSqlLesson = Omit<LearningLesson, 'example' | 'solution'> & {
  setup: string;
  query: string;
  answer: string;
  answerOutput: string;
};

function workedSqlLesson({ setup, query, answer, answerOutput, ...lesson }: WorkedSqlLesson): LearningLesson {
  const script = (statement: string) => `BEGIN;\n${setup}\n\n${statement}\nROLLBACK;`;
  return {
    ...lesson,
    example: script(query),
    solution: `${script(answer)}\n\n${answerOutput.split('\n').map(row => `-- ${row}`).join('\n')}`,
  };
}

export const SQL_EXTENDED_TUTORIALS: LearningCourse[] = [
  {
    id: 'postgresql-query-patterns',
    title: 'PostgreSQL query patterns',
    track: 'DATABASE',
    level: 'Intermediate',
    why: 'Read and combine relational data at the right level of detail. Run each example or solution independently in a PostgreSQL practice database and compare the returned rows with the expected output.',
    source: 'https://www.postgresql.org/docs/17/queries.html',
    prerequisite: { label: 'SQL foundations', href: '/learning/sql-foundations' },
    outcomes: [
      'Express a missing relationship using a correlated subquery.',
      'Compare snapshots and calculate subtotals without double-counting.',
      'Choose a window frame and traverse a graph with a recursive CTE.',
    ],
    jobPrep: false,
    lessons: [
      workedSqlLesson({
        title: 'Correlated subqueries with EXISTS and NOT EXISTS',
        concept: 'A correlated subquery refers to a value from the outer query, such as the workshop ID in the current row. EXISTS tests whether any matching row exists. It preserves one output row per workshop even when several bookings match. PostgreSQL can optimize the predicate as a semi-join or anti-join.',
        setup: `CREATE TEMP TABLE workshop (id integer PRIMARY KEY, title text NOT NULL);
CREATE TEMP TABLE booking (workshop_id integer, status text NOT NULL);
INSERT INTO workshop VALUES (1, 'Debugging'), (2, 'Testing'), (3, 'Refactoring');
INSERT INTO booking VALUES (1, 'confirmed'), (1, 'confirmed'),
  (2, 'pending'), (NULL, 'confirmed');`,
        query: `SELECT w.title
FROM workshop AS w
WHERE NOT EXISTS (
  SELECT 1 FROM booking AS b
  WHERE b.workshop_id = w.id AND b.status = 'confirmed'
)
ORDER BY w.id;`,
        expectedOutput: 'title\nTesting\nRefactoring',
        walkthrough: 'Debugging has confirmed bookings. Testing has only a pending booking, and Refactoring has none. The row without a workshop ID matches no workshop, so it leaves both results in place.',
        exercise: 'List workshops with at least one confirmed booking, returning each title once.',
        solutionHint: 'Change the existence predicate. Keep both filters inside the subquery.',
        answer: `SELECT w.title
FROM workshop AS w
WHERE EXISTS (
  SELECT 1 FROM booking AS b
  WHERE b.workshop_id = w.id AND b.status = 'confirmed'
)
ORDER BY w.id;`,
        answerOutput: 'title\nDebugging',
        pitfalls: ['NOT IN can yield unknown for every unmatched candidate when its subquery contains NULL.', 'A matching join may repeat a workshop once per booking.'],
      }),
      workedSqlLesson({
        title: 'Compare snapshots with UNION, INTERSECT, and EXCEPT',
        concept: 'Set operators combine rows with matching column counts and compatible types. UNION keeps rows present on either side, INTERSECT keeps rows present on both, and EXCEPT keeps left-side rows absent on the right. These operators remove duplicate rows by default. Adding ALL changes how repeated rows are counted.',
        setup: `CREATE TEMP TABLE monday (badge text);
CREATE TEMP TABLE friday (badge text);
INSERT INTO monday VALUES ('A'), ('A'), ('B'), ('C');
INSERT INTO friday VALUES ('B'), ('C'), ('D'), ('D');`,
        query: `WITH joined AS (
  SELECT badge FROM friday EXCEPT SELECT badge FROM monday
), left_early AS (
  SELECT badge FROM monday EXCEPT SELECT badge FROM friday
), present_both AS (
  SELECT badge FROM monday INTERSECT SELECT badge FROM friday
)
SELECT badge, 'joined' AS membership FROM joined
UNION ALL
SELECT badge, 'left' FROM left_early
UNION ALL
SELECT badge, 'retained' FROM present_both
ORDER BY badge;`,
        expectedOutput: 'badge | membership\nA | left\nB | retained\nC | retained\nD | joined',
        walkthrough: 'The two difference queries are directional. Monday contains A twice but the difference returns A once. Friday contains D twice but the corresponding difference returns D once. The final UNION ALL concatenates already disjoint membership groups.',
        exercise: 'Compute attendance counts from both complete snapshots combined. Count every appearance, including duplicates.',
        solutionHint: 'Use UNION ALL to concatenate the raw rows, then aggregate by badge.',
        answer: `WITH appearances AS (
  SELECT badge FROM monday
  UNION ALL
  SELECT badge FROM friday
)
SELECT badge, COUNT(*) AS appearances
FROM appearances
GROUP BY badge
ORDER BY badge;`,
        answerOutput: 'badge | appearances\nA | 2\nB | 2\nC | 2\nD | 2',
        pitfalls: ['EXCEPT is directional. Reversing the inputs answers a different question.', 'Applying an outer ORDER BY makes the combined order explicit. Input order alone does not order the result.'],
      }),
      workedSqlLesson({
        title: 'Find matching rows per group with LEFT JOIN LATERAL',
        concept: 'LATERAL lets a FROM subquery read columns from the row on its left. This is useful for top-N related rows when each account or workshop has its own limit. A left lateral join preserves a workshop with no matching reviews. A deterministic tie-breaker matters whenever LIMIT could select between tied rows.',
        setup: `CREATE TEMP TABLE workshop (id integer PRIMARY KEY, title text);
CREATE TEMP TABLE review (id integer PRIMARY KEY, workshop_id integer, rating integer);
INSERT INTO workshop VALUES (1, 'Testing'), (2, 'Design');
INSERT INTO review VALUES (11, 1, 3), (12, 1, 5), (13, 1, 5);`,
        query: `SELECT w.title, r.id AS review_id, r.rating
FROM workshop AS w
LEFT JOIN LATERAL (
  SELECT id, rating FROM review
  WHERE workshop_id = w.id
  ORDER BY rating DESC, id DESC
  LIMIT 1
) AS r ON true
ORDER BY w.id;`,
        expectedOutput: 'title | review_id | rating\nTesting | 13 | 5\nDesign | NULL | NULL',
        walkthrough: 'For Testing the subquery considers three reviews and returns review 13 because its rating and ID win the sort. For Design it returns no rows. LEFT JOIN preserves Design with NULL review fields.',
        exercise: 'Return the top two reviews per workshop while preserving workshops that have no reviews.',
        solutionHint: 'Increase the limit inside the lateral subquery and add an outer sort that orders the returned review rows.',
        answer: `SELECT w.title, r.id AS review_id, r.rating
FROM workshop AS w
LEFT JOIN LATERAL (
  SELECT id, rating FROM review
  WHERE workshop_id = w.id
  ORDER BY rating DESC, id DESC
  LIMIT 2
) AS r ON true
ORDER BY w.id, r.rating DESC, r.id DESC;`,
        answerOutput: 'title | review_id | rating\nTesting | 13 | 5\nTesting | 12 | 5\nDesign | NULL | NULL',
        pitfalls: ['Placing LIMIT on the outer query limits the entire result.', 'Filtering r.rating in the outer WHERE can remove workshops that have no review.'],
      }),
      workedSqlLesson({
        title: 'Distinguish subtotals from missing values with GROUPING SETS',
        concept: 'GROUPING SETS requests several grouped reports in one statement. PostgreSQL fills columns omitted by a grouping set with NULL. GROUPING produces a bit mask revealing which columns were omitted, with the rightmost argument in the lowest bit. This separates a subtotal from a detail row whose value was already NULL.',
        setup: `CREATE TEMP TABLE attendance (region text, format text, seats integer);
INSERT INTO attendance VALUES ('North','lab',4), ('North','talk',5),
  (NULL,'lab',3), ('South','lab',2);`,
        query: `SELECT GROUPING(region, format) AS grouped, region, format,
       SUM(seats) AS seats
FROM attendance
GROUP BY GROUPING SETS ((region, format), (region), ())
ORDER BY grouped, region NULLS LAST, format NULLS LAST;`,
        expectedOutput: 'grouped | region | format | seats\n0 | North | lab | 4\n0 | North | talk | 5\n0 | South | lab | 2\n0 | NULL | lab | 3\n1 | North | NULL | 9\n1 | South | NULL | 2\n1 | NULL | NULL | 3\n3 | NULL | NULL | 14',
        walkthrough: 'Mask zero keeps both inputs. Mask one rolls up across format while keeping region, which can itself be unknown. Mask three represents the entire input. The last two rows both print NULL in the region and format columns, but their grouping masks and counts show different meanings.',
        exercise: 'Return a row per workshop format plus an overall row. Label the overall total explicitly.',
        solutionHint: 'Use grouping sets for format and the empty grouping. In a CASE expression, GROUPING(format) equals one on the overall row.',
        answer: `SELECT CASE WHEN GROUPING(format) = 1 THEN 'All formats' ELSE format END AS scope,
       SUM(seats) AS seats
FROM attendance
GROUP BY GROUPING SETS ((format), ())
ORDER BY GROUPING(format), format;`,
        answerOutput: 'scope | seats\nlab | 9\ntalk | 5\nAll formats | 14',
        pitfalls: ['COALESCE(region, ...) alone cannot distinguish a subtotal from unknown input data.', 'Summing every row of the report counts the same input at multiple aggregation levels.'],
      }),
      workedSqlLesson({
        title: 'Calculate running totals with explicit window frames',
        concept: 'A window partition identifies related rows without collapsing them. A frame defines which rows contribute to a particular calculation within that partition. In a RANGE frame ordered by day, rows on the same day are peers. A ROWS frame ordered by day and a unique ID can calculate one running total per individual event.',
        setup: `CREATE TEMP TABLE visits (account text, day_number integer, id integer PRIMARY KEY, units integer);
INSERT INTO visits VALUES ('A',1,10,3), ('A',1,12,2), ('A',2,14,4),
  ('B',1,20,6), ('B',3,21,1);`,
        query: `SELECT account, id,
  SUM(units) OVER (PARTITION BY account ORDER BY day_number
    RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS through_day,
  SUM(units) OVER (PARTITION BY account ORDER BY day_number, id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS through_event
FROM visits
ORDER BY account, day_number, id;`,
        expectedOutput: 'account | id | through_day | through_event\nA | 10 | 5 | 3\nA | 12 | 5 | 5\nA | 14 | 9 | 9\nB | 20 | 6 | 6\nB | 21 | 7 | 7',
        walkthrough: 'Both of A’s first-day events see the same day total of five. The event frame sees three at event 10 and five at event 12. B belongs to another partition and starts at six.',
        exercise: 'Compute units from each event and its immediately preceding event in the same account. Show five result rows.',
        solutionHint: 'Use ROWS BETWEEN 1 PRECEDING AND CURRENT ROW. Keep the tie-breaker and account partition.',
        answer: `SELECT account, id,
  SUM(units) OVER (PARTITION BY account ORDER BY day_number, id
    ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS last_two
FROM visits
ORDER BY account, day_number, id;`,
        answerOutput: 'account | id | last_two\nA | 10 | 3\nA | 12 | 5\nA | 14 | 6\nB | 20 | 6\nB | 21 | 7',
        pitfalls: ['Omitting a frame can group peer rows in ways an event-level report did not intend.', 'A window calculation’s order does not guarantee display order.'],
      }),
      workedSqlLesson({
        title: 'Traverse a graph with a recursive CTE and a cycle guard',
        concept: 'A recursive CTE starts with a seed and repeatedly expands the rows it found. The expansion ends when it produces no more rows. If the graph can loop, store the path and skip an edge that returns to a vertex already on that path. The same vertex can still be reached along different paths.',
        setup: `CREATE TEMP TABLE hallway (start_at text, end_at text, PRIMARY KEY(start_at, end_at));
INSERT INTO hallway VALUES ('hall','lab'), ('hall','studio'), ('lab','store'),
  ('studio','garden'), ('garden','store'), ('store','hall');`,
        query: `WITH RECURSIVE walk(place, depth, path) AS (
  VALUES ('hall', 0, ARRAY['hall']::text[])
  UNION ALL
  SELECT h.end_at, w.depth + 1, w.path || h.end_at
  FROM walk AS w JOIN hallway AS h ON h.start_at = w.place
  WHERE NOT (h.end_at = ANY(w.path))
)
SELECT place, depth, array_to_string(path, '>') AS path
FROM walk
ORDER BY depth, place, path;`,
        expectedOutput: 'place | depth | path\nhall | 0 | hall\nlab | 1 | hall>lab\nstudio | 1 | hall>studio\ngarden | 2 | hall>studio>garden\nstore | 2 | hall>lab>store\nstore | 3 | hall>studio>garden>store',
        walkthrough: 'The hall produces lab and studio at depth one. The store is reachable by two paths. Both paths already contain hall when they reach store, so the edge back to hall is filtered out.',
        exercise: 'Return the number of edges on the shortest path from hall to each reachable place.',
        solutionHint: 'Keep the recursive expansion, then group by place and take the minimum depth over its paths.',
        answer: `WITH RECURSIVE walk(place, depth, path) AS (
  VALUES ('hall', 0, ARRAY['hall']::text[])
  UNION ALL
  SELECT h.end_at, w.depth + 1, w.path || h.end_at
  FROM walk AS w JOIN hallway AS h ON h.start_at = w.place
  WHERE NOT (h.end_at = ANY(w.path))
)
SELECT place, MIN(depth) AS shortest
FROM walk
GROUP BY place
ORDER BY shortest, place;`,
        answerOutput: 'place | shortest\nhall | 0\nlab | 1\nstudio | 1\ngarden | 2\nstore | 2',
        pitfalls: ['UNION on complete rows cannot suppress a cycle when each visit has a different path or depth.', 'Enumerating paths can grow quickly even when cycles are prevented. For large graphs, bound application queries and use an algorithm suited to shortest paths.'],
      }),
    ],
    quiz: [
      {
        question: 'Which operation selects workshops with no confirmed booking without repeating workshops?',
        options: ['An inner join', 'A correlated NOT EXISTS', 'A cartesian product', 'A rank over bookings'],
        correct: 1,
        explanation: 'NOT EXISTS evaluates the presence of matching right-side rows while keeping workshop grain.',
      },
      {
        question: 'Which operator preserves all raw occurrences from both inputs?',
        options: ['EXCEPT', 'INTERSECT', 'UNION', 'UNION ALL'],
        correct: 3,
        explanation: 'UNION ALL concatenates both inputs with their duplicate occurrences.',
      },
      {
        question: 'How can you identify a generated grand total when grouped columns contain NULL inputs?',
        options: ['Use GROUPING on the grouped expressions', 'Test whether all displayed fields are NULL', 'Check the display order', 'Apply COUNT(*) to the entire report'],
        correct: 0,
        explanation: 'GROUPING distinguishes omitted grouping columns from input values, including actual NULLs.',
      },
      {
        question: 'Why use ROWS with a unique tie-breaker for an event-by-event running total?',
        options: ['It removes duplicate values', 'It combines accounts into one partition', 'It specifies each event’s position in its partition', 'It prevents every operation from using an index'],
        correct: 2,
        explanation: 'A deterministic order plus a row-based frame lets each event contribute at its own position.',
      },
    ],
  },
  {
    id: 'postgresql-data-integrity-performance',
    title: 'PostgreSQL data integrity and performance',
    track: 'DATABASE',
    level: 'Advanced',
    why: 'Design constraints around business rules, measure targeted read paths, and use transactions for safe writes. Run each example and solution independently against a disposable PostgreSQL database. The scripts roll back their temporary data.',
    source: 'https://www.postgresql.org/docs/17/sql.html',
    prerequisite: { label: 'PostgreSQL query patterns', href: '/learning/postgresql-query-patterns' },
    outcomes: [
      'Enforce parent-child business rules with composite keys and constraints.',
      'Read EXPLAIN results while separating plan choice from result correctness.',
      'Perform conditional writes, use savepoints and page through tied keys.',
    ],
    jobPrep: false,
    lessons: [
      workedSqlLesson({
        title: 'Model relationships with scoped composite foreign keys',
        concept: 'In this schema each venue can reuse room numbers. Room identity is the pair (venue_id, room_no). A foreign key on the pair requires an event to choose a room from its own venue. The event’s title belongs to the event. The venue’s name and the room’s capacity are stored with their respective records.',
        setup: `CREATE TEMP TABLE venue (id integer PRIMARY KEY, name text NOT NULL);
CREATE TEMP TABLE room (
  venue_id integer REFERENCES venue(id),
  room_no integer,
  capacity integer NOT NULL CHECK (capacity > 0),
  PRIMARY KEY (venue_id, room_no)
);
CREATE TEMP TABLE event (
  id integer PRIMARY KEY,
  venue_id integer NOT NULL,
  room_no integer NOT NULL,
  title text NOT NULL,
  FOREIGN KEY (venue_id, room_no) REFERENCES room(venue_id, room_no)
);
INSERT INTO venue VALUES (1,'Library'), (2,'College');
INSERT INTO room VALUES (1,101,12), (2,101,30), (2,204,16);
INSERT INTO event VALUES (1,1,101,'Testing lab'), (2,2,101,'SQL lab');`,
        query: `SELECT e.title, v.name AS venue, r.room_no, r.capacity
FROM event AS e
JOIN room AS r ON (r.venue_id, r.room_no) = (e.venue_id, e.room_no)
JOIN venue AS v ON v.id = r.venue_id
ORDER BY e.id;`,
        expectedOutput: 'title | venue | room_no | capacity\nTesting lab | Library | 101 | 12\nSQL lab | College | 101 | 30',
        walkthrough: 'Both venues have a room 101. The composite join selects each event’s actual room and capacity. A reference to room 204 at the Library would violate the foreign key because that pair is absent.',
        exercise: 'For each venue and room, report how many events use that room. Include rooms without events.',
        solutionHint: 'Use room as the left side, match both key columns and count a non-null event ID.',
        answer: `SELECT r.venue_id, r.room_no, COUNT(e.id) AS events
FROM room AS r
LEFT JOIN event AS e ON (e.venue_id, e.room_no) = (r.venue_id, r.room_no)
GROUP BY r.venue_id, r.room_no
ORDER BY r.venue_id, r.room_no;`,
        answerOutput: 'venue_id | room_no | events\n1 | 101 | 1\n2 | 101 | 1\n2 | 204 | 0',
        pitfalls: ['A join using room number alone would pair events with rooms from other venues.', 'Foreign keys enforce existence. They do not by themselves prove users are authorized to read those rows.'],
      }),
      workedSqlLesson({
        title: 'Use a partial index and read EXPLAIN ANALYZE',
        concept: 'A partial index stores entries for rows satisfying a predicate. The index below orders currently open events by team and descending ID. PostgreSQL can use it when the query’s filters imply the index predicate. EXPLAIN ANALYZE executes the statement and records actual row counts. The planner may choose a different valid plan when the table size or statistics change.',
        setup: `CREATE TEMP TABLE event_log (id integer PRIMARY KEY, team_id integer, status text);
INSERT INTO event_log
SELECT id, id % 12 + 1, CASE WHEN id % 5 = 0 THEN 'open' ELSE 'closed' END
FROM generate_series(1, 12000) AS series(id);
CREATE INDEX clp_open_team_events_idx ON event_log (team_id, id DESC)
WHERE status = 'open';
ANALYZE event_log;`,
        query: `EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT id FROM event_log
WHERE status = 'open' AND team_id = 3
ORDER BY id DESC LIMIT 3;

SELECT id FROM event_log
WHERE status = 'open' AND team_id = 3
ORDER BY id DESC LIMIT 3;`,
        expectedOutput: 'Final SELECT rows (the plan text varies)\nid\n11990\n11930\n11870',
        walkthrough: 'Find the Limit node and check that the statement returns three rows. If the planner chooses clp_open_team_events_idx, inspect the index condition and check whether the plan avoids a separate sort. The plan can vary by environment. The sorted result should stay the same.',
        exercise: 'Inspect the same read for team 7 with a limit of two. Compare the final IDs with the result when the status filter is omitted.',
        solutionHint: 'Adjust team and limit. The second query includes closed events and generally cannot rely on the open-only index for the complete result.',
        answer: `EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT id FROM event_log WHERE status = 'open' AND team_id = 7
ORDER BY id DESC LIMIT 2;

WITH open_rows AS (
  SELECT id FROM event_log WHERE status = 'open' AND team_id = 7
  ORDER BY id DESC LIMIT 2
), all_rows AS (
  SELECT id FROM event_log WHERE team_id = 7
  ORDER BY id DESC LIMIT 2
)
SELECT 'open' AS scope, id FROM open_rows
UNION ALL
SELECT 'all', id FROM all_rows
ORDER BY scope DESC, id DESC;`,
        answerOutput: 'scope | id\nopen | 11970\nopen | 11910\nall | 11994\nall | 11982',
        pitfalls: ['EXPLAIN ANALYZE on a write performs the write. Use a controlled test database when investigating mutations.', 'An index has ongoing storage and write costs. Validate a representative query before choosing one.'],
      }),
      workedSqlLesson({
        title: 'Guard a concurrent inventory update in one statement',
        concept: 'A write that depends on remaining inventory should check stock at the point of mutation. In PostgreSQL Read Committed isolation, an UPDATE waiting for a concurrent change rechecks its predicate against the committed row version before applying the update. Use a condition on availability and inspect whether the statement returned a row. An additional check constraint protects the stored invariant.',
        setup: `CREATE TEMP TABLE inventory (
  sku text PRIMARY KEY,
  available integer NOT NULL CHECK (available >= 0)
);
INSERT INTO inventory VALUES ('lab-kit', 2);`,
        query: `WITH changed AS (
  UPDATE inventory
  SET available = available - 1
  WHERE sku = 'lab-kit' AND available >= 1
  RETURNING available
)
SELECT EXISTS (SELECT 1 FROM changed) AS reserved,
       (SELECT available FROM changed) AS remaining;`,
        expectedOutput: 'reserved | remaining\ntrue | 1',
        walkthrough: 'The lab kit starts with two units. The guarded update subtracts one and returns the new availability. A failure to match produces no changed row. The existence flag then becomes false. Applications can translate that outcome into an out-of-stock response.',
        exercise: 'Ask for three units from the original stock of two. Return the reservation result and current inventory state.',
        solutionHint: 'Use a request quantity of three in both the predicate and the subtraction. Read table state in a separate statement after the guarded write.',
        answer: `WITH changed AS (
  UPDATE inventory
  SET available = available - 3
  WHERE sku = 'lab-kit' AND available >= 3
  RETURNING available
)
SELECT EXISTS (SELECT 1 FROM changed) AS reserved,
       (SELECT available FROM changed) AS remaining;
SELECT sku, available FROM inventory ORDER BY sku;`,
        answerOutput: 'reserved | remaining\nfalse | NULL\n\nsku | available\nlab-kit | 2',
        pitfalls: ['A separate availability SELECT followed by an unguarded UPDATE can use stale information.', 'When a Serializable transaction reports SQLSTATE 40001, handle the error by retrying the whole transaction where safe. A conditional update also needs a separate idempotency key if clients can replay an already successful operation.'],
      }),
      workedSqlLesson({
        title: 'Keep required changes while undoing optional work with SAVEPOINT',
        concept: 'A savepoint marks a position inside a transaction. ROLLBACK TO SAVEPOINT undoes later database changes and leaves the outer transaction open, including its earlier writes. A savepoint does not commit anything. Another transaction can see committed changes only after the outer transaction commits.',
        setup: `CREATE TEMP TABLE dispatch_line (id integer PRIMARY KEY, packed boolean NOT NULL);
INSERT INTO dispatch_line VALUES (1, false), (2, false), (3, false);`,
        query: `UPDATE dispatch_line SET packed = true WHERE id = 1;
SAVEPOINT before_optional;
UPDATE dispatch_line SET packed = true WHERE id IN (2, 3);
ROLLBACK TO SAVEPOINT before_optional;
SELECT id, packed FROM dispatch_line ORDER BY id;`,
        expectedOutput: 'id | packed\n1 | true\n2 | false\n3 | false',
        walkthrough: 'Line one was packed before the savepoint, so it stays true. The rollback reverses the changes to lines two and three. The example’s final transaction rollback removes the entire practice setup.',
        exercise: 'Undo packing line two, then pack line three before returning the final state.',
        solutionHint: 'Roll back to the savepoint before packing line three.',
        answer: `UPDATE dispatch_line SET packed = true WHERE id = 1;
SAVEPOINT before_optional;
UPDATE dispatch_line SET packed = true WHERE id = 2;
ROLLBACK TO SAVEPOINT before_optional;
UPDATE dispatch_line SET packed = true WHERE id = 3;
RELEASE SAVEPOINT before_optional;
SELECT id, packed FROM dispatch_line ORDER BY id;`,
        answerOutput: 'id | packed\n1 | true\n2 | false\n3 | true',
        pitfalls: ['Full ROLLBACK ends the transaction and undoes work before the savepoint as well.', 'Rolling back database changes does not undo external operations such as sending an email.'],
      }),
      workedSqlLesson({
        title: 'Keyset pagination with a stable cursor',
        concept: 'Keyset pagination uses values from the last item on the previous page. For an order of (listed_at DESC, id DESC), the next page selects keys that compare less than the cursor pair, then applies that same ordering. The unique ID separates listings with equal timestamps.',
        setup: `CREATE TEMP TABLE listing (
  id integer PRIMARY KEY, listed_at timestamp NOT NULL, title text NOT NULL
);
INSERT INTO listing VALUES (5,'2026-02-01 10:00','SQL lab'),
  (4,'2026-02-01 10:00','Debugging lab'), (3,'2026-02-01 10:00','Design lab'),
  (2,'2026-02-01 09:00','HTTP lab'), (1,'2026-02-01 09:00','Git lab');
CREATE INDEX clp_listing_order_idx ON listing (listed_at DESC, id DESC);`,
        query: `SELECT id, title FROM listing
WHERE (listed_at, id) < (TIMESTAMP '2026-02-01 10:00', 4)
ORDER BY listed_at DESC, id DESC
LIMIT 2;`,
        expectedOutput: 'id | title\n3 | Design lab\n2 | HTTP lab',
        walkthrough: 'The first page would contain IDs five and four. ID three shares the cursor time but sorts next because its ID is smaller than four. The next available row is ID two at the earlier time.',
        exercise: 'Use the second row of this page as your next cursor and show the last available listing.',
        solutionHint: 'The preceding row has ID two and a 09:00 timestamp. Keep the compound sort and a strict inequality.',
        answer: `SELECT id, title FROM listing
WHERE (listed_at, id) < (TIMESTAMP '2026-02-01 09:00', 2)
ORDER BY listed_at DESC, id DESC
LIMIT 2;`,
        answerOutput: 'id | title\n1 | Git lab',
        pitfalls: ['A timestamp-only cursor skips rows tied at the page boundary.', 'Changing sort-key values during a browse can move rows between pages. Use a snapshot or another consistent read strategy when a report requires a fixed inventory.'],
      }),
    ],
    quiz: [
      {
        question: 'Which constraint requires each referenced room number to belong to the stated venue?',
        options: ['A foreign key on venue and room as a pair', 'A uniqueness constraint on the event title', 'A check that the room number is positive', 'A nullable event status'],
        correct: 0,
        explanation: 'The composite key links both pieces of identity in one relationship.',
      },
      {
        question: 'What does EXPLAIN ANALYZE add compared with EXPLAIN?',
        options: ['A guarantee that every query uses an index', 'Execution metrics from actually running the statement', 'A migration that creates indexes automatically', 'A copy of the table in a new schema'],
        correct: 1,
        explanation: 'ANALYZE runs the statement and reports measurements from that execution.',
      },
      {
        question: 'Where should a stock check occur for a single-row atomic reservation?',
        options: ['Only after writing', 'In an unrelated select on a read replica', 'Only in the client button handler', 'In the conditional UPDATE predicate'],
        correct: 3,
        explanation: 'A guard on the actual write checks the row as PostgreSQL applies the mutation.',
      },
      {
        question: 'Which values belong in a cursor when ordering by timestamp and ID?',
        options: ['The page number', 'The timestamp alone', 'The timestamp and ID from the last result', 'The total row count'],
        correct: 2,
        explanation: 'The cursor encodes the full order, including its unique tie-breaker.',
      },
    ],
  },
];

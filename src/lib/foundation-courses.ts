import type { LearningCourse } from "./career-courses";
export const FOUNDATION_COURSES: LearningCourse[] = [
  {
    "id": "javascript-foundations",
    "title": "JavaScript foundations \u2014 from values to reliable asynchronous code",
    "track": "FRONTEND",
    "level": "Foundation",
    "why": "Start here with basic computer skills. Run the examples in a browser console or Node.js. Follow the lessons in order, predict each output, then solve the exercise before opening its solution.",
    "source": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    "lessons": [
      {
        "title": "Values, types and explicit conversion",
        "expectedOutput": "121\n13\nfalse\nfalse",
        "concept": "JavaScript numbers represent quantities, strings hold text, and booleans represent true or false. Form inputs arrive as text. Use Number to convert numeric text before adding it to another number.\n\nThe plus operator joins text when one side is a string. An invalid numeric string converts to NaN. Use Number.isFinite to test whether the result is a usable finite number. Strict equality (===) also checks that both values have the same type.",
        "example": "const rawMinutes = \"12\";\nconsole.log(rawMinutes + 1); // \"121\"\nconst minutes = Number(rawMinutes);\nconsole.log(minutes + 1); // 13\nconsole.log(Number.isFinite(Number(\"twelve\"))); // false\nconsole.log(12 === \"12\"); // false",
        "walkthrough": "The first statement uses a string operand, so plus concatenates. Number creates a numeric value for the second calculation. The nonnumeric word cannot become a finite number. Strict equality returns false for the number and the string. Number(\"\") is zero, so required inputs need a separate blank check before conversion.",
        "exercise": "Write parseMinutes(raw) to accept text containing digits and optional surrounding spaces. Return a whole number from 1 through 240. Try a valid value, blank input, a decimal, text containing letters and a value outside the range.",
        "solutionHint": "Trim the text. Use a digit pattern before converting with Number, then check the range.",
        "pitfalls": [
          "Number(\"\") silently produces zero.",
          "parseInt(\"12abc\") accepts a prefix; it does not validate an entire numeric input."
        ],
        "solution": "function parseMinutes(raw) {\n  const text = raw.trim();\n  if (!/^\\d+$/.test(text)) throw new Error(\"Enter digits for the minutes\");\n  const minutes = Number(text);\n  if (minutes < 1 || minutes > 240) throw new Error(\"Use 1 to 240 minutes\");\n  return minutes;\n}\n\nfor (const input of [\" 25 \", \"\", \"1.5\", \"12abc\", \"241\"]) {\n  try {\n    console.log(parseMinutes(input));\n  } catch (error) {\n    console.log(error.message);\n  }\n}"
      },
      {
        "title": "Functions, scope and closures",
        "expectedOutput": "1 2 1",
        "concept": "A function receives values through its parameters and sends a result back with return. Declare variables inside the function when each call needs its own state.\n\nA closure lets a function retain access to surrounding variables. Here, each call to createCounter creates a separate value variable. Each returned function can increase its own count.",
        "example": "function createCounter() {\n  let value = 0;\n  return function increment() {\n    value += 1;\n    return value;\n  };\n}\nconst first = createCounter();\nconst second = createCounter();\nconsole.log(first(), first(), second()); // 1 2 1",
        "walkthrough": "Calling createCounter creates value with zero. The returned function retains access to that call's binding. Two calls to first change the same binding. Calling createCounter again creates another binding for second, so its first result is one. The inner function does not receive value as a parameter; it resolves it through lexical scope.",
        "exercise": "Write createAttemptCounter(limit) that returns a function. Each call returns the attempt number until the limit is reached, then throws. Validate that limit is a positive integer.",
        "solutionHint": "Keep the counter inside the factory. Check the limit before incrementing to preserve state after a rejected attempt.",
        "pitfalls": [
          "Returning console.log(value) returns undefined.",
          "A global counter would accidentally share attempts across separate users or quizzes."
        ],
        "solution": "function createAttemptCounter(limit) {\n  if (!Number.isInteger(limit) || limit < 1) throw new Error(\"Invalid limit\");\n  let attempts = 0;\n  return () => {\n    if (attempts >= limit) throw new Error(\"Attempt limit reached\");\n    attempts += 1;\n    return attempts;\n  };\n}\nconst attempt = createAttemptCounter(2);\nconsole.log(attempt(), attempt()); // 1 2\ntry {\n  attempt();\n} catch (error) {\n  console.log(error.message);\n}"
      },
      {
        "title": "Arrays, references and immutable updates",
        "expectedOutput": "false\n2\nfalse",
        "concept": "An array is an ordered list. Use map to transform each item, filter to keep matching items, and reduce to combine items into a single result.\n\nThe example produces a new array and copies the row that changes. The original still holds the old value. Spreading just the array would leave the objects inside shared.",
        "example": "const lessons = [{id: \"a\", done: false}, {id: \"b\", done: true}];\nconst updated = lessons.map(lesson =>\n  lesson.id === \"a\" ? {...lesson, done: true} : lesson\n);\nconsole.log(lessons[0].done); // false\nconsole.log(updated.filter(lesson => lesson.done).length); // 2\nconsole.log(updated === lessons); // false",
        "walkthrough": "map visits each row. For a, spread creates a new object and overrides done. For b, the original object is reused because it needs no change. The original a still has false, while the updated array contains two completed rows. Reusing unchanged rows is safe as long as consumers also respect the no-mutation contract.",
        "exercise": "Create completeLesson(lessons, id). Return updated rows without changing the input. Then derive unique completed IDs and a percentage. Decide how an empty list behaves.",
        "solutionHint": "Use map for the update and a Set for IDs. Define empty-list percentage as zero to avoid dividing by zero.",
        "pitfalls": [
          "Array spread is shallow.",
          "Repeatedly appending completed IDs can produce percentages above 100."
        ],
        "solution": "function completeLesson(lessons, id) {\n  return lessons.map(lesson => lesson.id === id ? { ...lesson, done: true } : lesson);\n}\n\nfunction completedIds(lessons) {\n  return new Set(lessons.filter(lesson => lesson.done).map(lesson => lesson.id));\n}\n\nfunction completionPercent(lessons) {\n  const total = new Set(lessons.map(lesson => lesson.id)).size;\n  return total === 0 ? 0 : Math.round(completedIds(lessons).size / total * 100);\n}\n\nconst original = [\n  { id: \"a\", done: false }, { id: \"a\", done: false }, { id: \"b\", done: false },\n];\nconst updated = completeLesson(original, \"a\");\nconsole.log(original[0].done);\nconsole.log(JSON.stringify([...completedIds(updated)]));\nconsole.log(completionPercent(updated));\nconsole.log(completionPercent([]));"
      },
      {
        "title": "Promises, HTTP errors and response validation",
        "expectedOutput": "1",
        "concept": "A promise represents a result that may arrive later. Use await inside an async function to wait for that result. If the promise rejects, a surrounding try/catch can handle the error.\n\nFetch may return a response with an error status. Check response.ok first, parse its JSON and confirm that the data has the shape you need. For a live search field, AbortController can cancel an earlier request when the search changes. Check that a result still belongs to the active query before showing it.",
        "example": "async function readRows(response) {\n  if (!response.ok) throw new Error(\"HTTP \" + response.status);\n  let body;\n  try { body = await response.json(); }\n  catch { throw new Error(\"Response was not valid JSON\"); }\n  if (!body || !Array.isArray(body.rows)) throw new Error(\"Rows missing\");\n  return body.rows;\n}\n(async () => {\n  const response = new Response(JSON.stringify({rows:[{id:1}]}));\n  console.log((await readRows(response)).length); // 1\n})();",
        "walkthrough": "The Response object provides a deterministic exercise without requiring a live server. readRows checks status, parsing and structure in order. Changing its body to an empty string reaches the parsing error. Changing rows to a string reaches the schema error. The function rejects in both cases, allowing a caller to display an appropriate failure state.",
        "exercise": "Try readRows with an empty list, an empty body, an HTML body, HTTP status 503 and JSON that has no rows property. Print the number of rows or the error for each case.",
        "solutionHint": "Use Response to create sample responses. Catch each failure inside the loop so later cases still run.",
        "pitfalls": [
          "Calling response.json unconditionally exposes low-level parsing errors.",
          "Catching every error and returning [] makes failures look like legitimate empty results."
        ],
        "solution": "async function readRows(response) {\n  if (!response.ok) throw new Error(\"HTTP \" + response.status);\n  let body;\n  try { body = await response.json(); }\n  catch { throw new Error(\"Response was not valid JSON\"); }\n  if (!body || !Array.isArray(body.rows)) throw new Error(\"Rows missing\");\n  return body.rows;\n}\n\nasync function demo() {\n  const cases = [\n    new Response(JSON.stringify({rows:[]})),\n    new Response(\"\"),\n    new Response(\"<html>Error</html>\"),\n    new Response(\"{}\", {status:503}),\n    new Response(JSON.stringify({items:[]}))\n  ];\n  for (const response of cases) {\n    try { console.log(\"Rows:\", (await readRows(response)).length); }\n    catch (error) { console.log(error.message); }\n  }\n}\ndemo();"
      },
      {
        "title": "Capstone \u2014 a deterministic searchable catalogue",
        "expectedOutput": "[\"oop\"]",
        "concept": "Search by comparing the query with each row’s title and tags. Trim spaces and use lowercase so extra spaces or uppercase letters give consistent results. Return an empty list for a blank query.\n\nSort matches by title and use the stable ID to identify duplicates. Try a small local catalogue so you can verify ordering and matches by hand.",
        "example": "const catalogue = [\n  {id:\"oop\", title:\"Object oriented programming\", tags:[\"java\", \"oop\"]},\n  {id:\"joins\", title:\"SQL joins\", tags:[\"sql\", \"database\"]}\n];\nfunction search(rows, raw) {\n  const q = raw.trim().toLowerCase();\n  if (!q) return [];\n  return rows.filter(row =>\n    [row.title, ...row.tags].join(\" \").toLowerCase().includes(q)\n  ).sort((a,b) => a.title.localeCompare(b.title));\n}\nconsole.log(JSON.stringify(search(catalogue, \" OOP \").map(row => row.id))); // [\"oop\"]",
        "walkthrough": "The query becomes oop. The first row matches through its tags even though the title uses the expanded phrase. The second row does not match. Sorting by title makes ordering independent of input insertion order. This version performs substring matching; searching multiple words uses the entire phrase. That rule should be documented before adding fuzzy matching.",
        "exercise": "Extend the catalogue search. Treat js as javascript and dbms as database. Return at most ten distinct lesson IDs, using title order. Check both aliases, mixed case, blank input, an absent keyword and a repeated lesson.",
        "solutionHint": "Normalize aliases before matching. Use a Set to keep the first occurrence of each ID in title order, then take the first ten.",
        "pitfalls": [
          "An index built from private records leaks data even if the UI hides some results.",
          "A no-results state and a failed request need different messages."
        ],
        "solution": "function search(rows, raw) {\n  const q = raw.trim().toLowerCase();\n  if (!q) return [];\n  return rows.filter(row =>\n    [row.title, ...row.tags].join(\" \").toLowerCase().includes(q)\n  ).sort((a,b) => a.title.localeCompare(b.title));\n}\n\nconst catalogue = [\n  { id: \"joins\", title: \"SQL joins\", tags: [\"sql\", \"database\"] },\n  { id: \"loops\", title: \"JavaScript loops\", tags: [\"javascript\"] },\n  { id: \"joins\", title: \"SQL joins\", tags: [\"sql\", \"database\"] },\n];\nconst aliases = new Map([[\"js\", \"javascript\"], [\"dbms\", \"database\"]]);\n\nfunction searchIds(rows, raw) {\n  const normalized = raw.trim().toLowerCase();\n  const results = search(rows, aliases.get(normalized) ?? normalized);\n  return [...new Set(results.map(row => row.id))].slice(0, 10);\n}\n\nfor (const query of [\" JS \", \"dbms\", \"sql\", \"\", \"missing\"]) {\n  console.log(JSON.stringify(searchIds(catalogue, query)));\n}"
      }
    ],
    "quiz": [
      {
        "question": "What does Number(\"\") return?",
        "options": [
          "NaN",
          "0",
          "undefined",
          "An exception"
        ],
        "correct": 1,
        "explanation": "An empty string converts to zero, so validate required input before numeric conversion."
      },
      {
        "question": "What does [...rows] copy?",
        "options": [
          "Every nested object",
          "Only the outer array",
          "Nothing",
          "The database"
        ],
        "correct": 1,
        "explanation": "The array is new, but nested references remain shared."
      },
      {
        "question": "A fetch receives HTTP 503. What must the caller check?",
        "options": [
          "Only the network connection",
          "response.ok or status",
          "The filename",
          "The browser theme"
        ],
        "correct": 1,
        "explanation": "HTTP error responses can fulfill fetch; status checking is separate from JSON parsing."
      },
      {
        "question": "An older search finishes after a newer one. What prevents stale display?",
        "options": [
          "Always display the last arrival",
          "Ignore the query",
          "Cancellation and active-query validation",
          "Increase font size"
        ],
        "correct": 2,
        "explanation": "Associate results with their initiating query and cancel or discard stale work."
      }
    ],
    "jobPrep": false,
    "outcomes": [
      "Explain values, references and scope",
      "Transform collections without accidental mutation",
      "Handle asynchronous success, failure and cancellation",
      "Build a searchable lesson catalogue"
    ]
  },
  {
    "id": "python-foundations",
    "title": "Python Foundations",
    "track": "DATA",
    "level": "Foundation",
    "why": "Work with lists, dictionaries and functions. Then build a small study report that adds up learning time and points out invalid rows.",
    "prerequisite": { "label": "Python variables, loops and functions", "href": "/learning/python-first-steps" },
    "source": "https://docs.python.org/3/tutorial/",
    "lessons": [
      {
        "title": "Bindings, mutable lists and copying",
        "expectedOutput": "True\nTrue\nFalse",
        "concept": "When you assign one list to another name, both names refer to the same list. A change through either name is visible through the other. A shallow copy with list.copy creates a new outer list while the objects inside remain shared.\n\nFor this example, the single row is a dictionary. Make a fresh dictionary for a row before editing it if the caller still needs the original.",
        "example": "original = [{\"lesson\": \"variables\", \"done\": False}]\nalias = original\nouter_copy = original.copy()\nouter_copy[0][\"done\"] = True\nprint(original[0][\"done\"])  # True\nprint(alias is original)  # True\nprint(outer_copy is original)  # False",
        "walkthrough": "outer_copy is a different list, but its first element is the same dictionary. Updating that dictionary is visible through original. Identity checks distinguish the lists, while the nested reference still connects them. To keep original unchanged, copy the row dictionary before changing its field.",
        "exercise": "Write mark_done(rows, lesson) that returns updated dictionaries and preserves the original rows. Verify both the changed row and an untouched row.",
        "solutionHint": "Copy each row with dict(row), then update done in the copied row whose lesson matches.",
        "pitfalls": [
          "A shallow copy does not detach nested objects.",
          "A default argument such as rows=[] can share state across calls."
        ],
        "solution": "def mark_done(rows, lesson):\n    updated = []\n    for row in rows:\n        copy = dict(row)\n        if copy[\"lesson\"] == lesson:\n            copy[\"done\"] = True\n        updated.append(copy)\n    return updated\n\nsource = [\n    {\"lesson\": \"variables\", \"done\": False},\n    {\"lesson\": \"loops\", \"done\": False},\n]\nresult = mark_done(source, \"variables\")\nassert [row[\"done\"] for row in source] == [False, False]\nassert [row[\"done\"] for row in result] == [True, False]\nprint([row[\"done\"] for row in result])"
      },
      {
        "title": "Functions, return values and validation contracts",
        "expectedOutput": "80.0",
        "concept": "A function contract says which inputs the function accepts, what it returns and how it reports a failure. Use return when the caller needs the result. Printing is useful when you want to see the result as you learn.\n\nHere, average accepts a nonempty list of numbers from 0 through 100. Python treats booleans as integers in some checks, so the function rejects them first. Try a normal value, both ends of the allowed range and an invalid value.",
        "example": "def average(scores):\n    if not scores:\n        raise ValueError(\"At least one score is required\")\n    if any(isinstance(score, bool) or not isinstance(score, (int, float))\n           or not 0 <= score <= 100 for score in scores):\n        raise ValueError(\"Scores must be numbers from 0 to 100\")\n    return sum(scores) / len(scores)\n\nprint(average([60, 80, 100]))  # 80.0",
        "walkthrough": "The empty check prevents division by zero and provides a meaningful error. The generator passed to any stops when an invalid score is found. The sum is 240 and the length is three, producing 80.0. NaN fails the inclusive range comparison, and infinity lies outside the permitted range.",
        "exercise": "Add tests for [0], [100], [], [True], [-1], [101] and a numeric string. Explain why silently converting the string changes the contract.",
        "solutionHint": "Keep conversion in a separate parser if callers need string support. The averaging function should keep one clear input contract.",
        "pitfalls": [
          "bool passes an ordinary int type check.",
          "Returning zero for an empty set can imply a measured average that never existed."
        ],
        "solution": "def average(scores):\n    if not scores:\n        raise ValueError(\"At least one score is required\")\n    if any(isinstance(score, bool) or not isinstance(score, (int, float))\n           or not 0 <= score <= 100 for score in scores):\n        raise ValueError(\"Scores must be numbers from 0 to 100\")\n    return sum(scores) / len(scores)\n\nassert average([0]) == 0\nassert average([100]) == 100\nfor values in ([], [True], [-1], [101], [\"80\"]):\n    try:\n        average(values)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError(f\"Expected rejection: {values}\")\nprint(\"7 checks passed\")"
      },
      {
        "title": "Dictionaries, sets and grouped aggregation",
        "expectedOutput": "[('python', 10), ('sql', 20)]",
        "concept": "A set tracks which event IDs you have already seen. A dictionary pairs each course name with a total. Together they let you count each event once and add its minutes to the right course.\n\nUse dict.get with a default of zero when a course appears for the first time. To calculate averages, track each course’s sum and count and divide after processing all the rows.",
        "example": "events = [\n    {\"id\": \"a\", \"course\": \"python\", \"minutes\": 10},\n    {\"id\": \"b\", \"course\": \"sql\", \"minutes\": 20},\n    {\"id\": \"a\", \"course\": \"python\", \"minutes\": 10},\n]\nseen = set()\ntotals = {}\nfor event in events:\n    if event[\"id\"] in seen:\n        continue\n    seen.add(event[\"id\"])\n    course = event[\"course\"]\n    totals[course] = totals.get(course, 0) + event[\"minutes\"]\nprint(sorted(totals.items()))  # [('python', 10), ('sql', 20)]",
        "walkthrough": "The first event adds a to seen and creates python's total. The second adds b and creates sql's total. The third repeats a and is skipped. This chooses the first occurrence of an ID. If duplicate IDs carry conflicting payloads, that policy should instead flag the conflict when correctness requires investigation.",
        "exercise": "Compute average minutes per course while deduplicating IDs. Test unequal group sizes and a repeated event.",
        "solutionHint": "Maintain separate sums and counts for each course. Divide only after processing all accepted events.",
        "pitfalls": [
          "Deduplicating by value can erase legitimate equal observations.",
          "An average of group averages ignores unequal group sizes."
        ],
        "solution": "def averages(events):\n    seen, totals, counts = set(), {}, {}\n    for event in events:\n        if event[\"id\"] in seen:\n            continue\n        seen.add(event[\"id\"])\n        course = event[\"course\"]\n        totals[course] = totals.get(course, 0) + event[\"minutes\"]\n        counts[course] = counts.get(course, 0) + 1\n    return {course: totals[course] / counts[course] for course in totals}\n\nevents = [\n    {\"id\": \"a\", \"course\": \"python\", \"minutes\": 10},\n    {\"id\": \"b\", \"course\": \"sql\", \"minutes\": 20},\n    {\"id\": \"a\", \"course\": \"python\", \"minutes\": 10},\n    {\"id\": \"c\", \"course\": \"python\", \"minutes\": 30},\n]\nresult = averages(events)\nassert result == {\"python\": 20.0, \"sql\": 20.0}\nprint(sorted(result.items()))"
      },
      {
        "title": "Exceptions and readable file boundaries",
        "expectedOutput": "[{'course': 'python'}]",
        "concept": "Opening a file and parsing its contents can fail for different reasons. Use with open(..., encoding=\"utf-8\") to close a file automatically. A missing file raises FileNotFoundError. Malformed JSON raises JSONDecodeError.\n\nEven valid JSON can hold a value with the wrong shape. parse_rows checks for a list after parsing. Keeping parsing in a separate function lets you test it with short strings.",
        "example": "import json\n\ndef parse_rows(text):\n    try:\n        rows = json.loads(text)\n    except json.JSONDecodeError as error:\n        raise ValueError(\"Input must be valid JSON\") from error\n    if not isinstance(rows, list):\n        raise ValueError(\"Expected a list of rows\")\n    return rows\n\nprint(parse_rows('[{\"course\":\"python\"}]'))",
        "walkthrough": "The JSON string becomes a list containing a dictionary. Passing an empty string triggers JSONDecodeError and produces a clearer ValueError with a linked cause. Passing an object such as {} parses successfully but fails the top-level list contract. Each row still needs its own validation before processing.",
        "exercise": "Write load_rows(path) using UTF-8 and a with statement. Test a valid file, a missing file and a file containing an object instead of a list.",
        "solutionHint": "Let FileNotFoundError retain its meaning or translate it at the caller. Reuse parse_rows rather than duplicating schema checks.",
        "pitfalls": [
          "Valid JSON can still have the wrong shape.",
          "An empty result returned after an exception makes missing data difficult to detect."
        ],
        "solution": "import json\nimport tempfile\nfrom pathlib import Path\n\ndef parse_rows(text):\n    try:\n        rows = json.loads(text)\n    except json.JSONDecodeError as error:\n        raise ValueError(\"Input must be valid JSON\") from error\n    if not isinstance(rows, list):\n        raise ValueError(\"Expected a list of rows\")\n    return rows\n\ndef load_rows(path):\n    with open(path, \"r\", encoding=\"utf-8\") as handle:\n        return parse_rows(handle.read())\n\nwith tempfile.TemporaryDirectory() as directory:\n    path = Path(directory) / \"rows.json\"\n\n    for text in ('[{\"course\": \"python\"}]', \"{}\"):\n        path.write_text(text, encoding=\"utf-8\")\n        try:\n            print(load_rows(path))\n        except ValueError as error:\n            print(error)\n\n    try:\n        load_rows(Path(directory) / \"missing.json\")\n    except FileNotFoundError:\n        print(\"File not found\")"
      },
      {
        "title": "Capstone \u2014 validate, quarantine and summarize activity",
        "expectedOutput": "{'id': 'a', 'course': 'python', 'minutes': 10}",
        "concept": "Build a short study report. Validate each row, keep a set of accepted IDs and add accepted minutes to the course total. When a row fails validation, record its position and the reason.\n\nCheck validity before adding an ID to the set. That way, an invalid row leaves a later valid row with the same ID eligible. The first valid row for each ID contributes to the totals.",
        "example": "def validate_row(row):\n    if not isinstance(row, dict):\n        raise ValueError(\"Row must be an object\")\n    for key in (\"id\", \"course\"):\n        if not isinstance(row.get(key), str) or not row[key].strip():\n            raise ValueError(f\"{key} is required\")\n    minutes = row.get(\"minutes\")\n    if isinstance(minutes, bool) or not isinstance(minutes, int) or minutes < 0:\n        raise ValueError(\"minutes must be a nonnegative integer\")\n    return {\"id\": row[\"id\"].strip(), \"course\": row[\"course\"].strip(), \"minutes\": minutes}\n\nprint(validate_row({\"id\":\" a \", \"course\":\"python\", \"minutes\":10}))",
        "walkthrough": "Validation checks shape before accessing required fields. It rejects blank identifiers and booleans used as integers. The returned dictionary normalizes identifiers and includes only the fields needed by the next stage. A row with negative minutes is rejected before it can reduce a course's accumulated total.",
        "exercise": "Build summarize(rows) returning totals and errors. Include duplicate IDs, negative minutes, missing courses and valid zero-minute rows. State your duplicate policy.",
        "solutionHint": "Validate first. Track accepted IDs. Record duplicate IDs as errors rather than silently dropping them, so every input row is accounted for.",
        "pitfalls": [
          "Adding invalid minutes can make a report plausible but wrong.",
          "Silently dropping duplicate rows hides upstream delivery problems."
        ],
        "solution": "def validate_row(row):\n    if not isinstance(row, dict):\n        raise ValueError(\"Row must be an object\")\n    for key in (\"id\", \"course\"):\n        if not isinstance(row.get(key), str) or not row[key].strip():\n            raise ValueError(f\"{key} is required\")\n    minutes = row.get(\"minutes\")\n    if isinstance(minutes, bool) or not isinstance(minutes, int) or minutes < 0:\n        raise ValueError(\"minutes must be a nonnegative integer\")\n    return {\"id\": row[\"id\"].strip(), \"course\": row[\"course\"].strip(), \"minutes\": minutes}\n\ndef summarize(rows):\n    totals, errors, seen = {}, [], set()\n    for position, raw in enumerate(rows, start=1):\n        try:\n            row = validate_row(raw)\n            if row[\"id\"] in seen:\n                raise ValueError(\"Duplicate event ID\")\n            seen.add(row[\"id\"])\n            totals[row[\"course\"]] = totals.get(row[\"course\"], 0) + row[\"minutes\"]\n        except ValueError as error:\n            errors.append({\"row\": position, \"reason\": str(error)})\n    return {\"totals\": totals, \"errors\": errors}\n\nreport = summarize([\n    {\"id\": \"a\", \"course\": \"python\", \"minutes\": 10},\n    {\"id\": \"a\", \"course\": \"python\", \"minutes\": 10},\n    {\"id\": \"b\", \"course\": \"sql\", \"minutes\": -1},\n    {\"id\": \"c\", \"minutes\": 5},\n    {\"id\": \"b\", \"course\": \"sql\", \"minutes\": 0},\n])\nassert report[\"totals\"] == {\"python\": 10, \"sql\": 0}\nassert [error[\"row\"] for error in report[\"errors\"]] == [2, 3, 4]\nprint(report[\"totals\"])\nfor error in report[\"errors\"]:\n    print(error[\"row\"], error[\"reason\"])"
      }
    ],
    "quiz": [
      {
        "question": "What does assignment b = a do for a list?",
        "options": [
          "Deep-copies it",
          "Binds b to the same object",
          "Makes it immutable",
          "Creates a tuple"
        ],
        "correct": 1,
        "explanation": "Both names refer to the same list until one is rebound."
      },
      {
        "question": "Why explicitly reject bool when validating integer minutes?",
        "options": [
          "bool is a subclass of int",
          "bool cannot be stored",
          "bool is a string",
          "It improves sorting"
        ],
        "correct": 0,
        "explanation": "An ordinary integer isinstance check would accept True and False."
      },
      {
        "question": "How should a report calculate an overall average?",
        "options": [
          "Average group averages equally",
          "Divide total sum by total count",
          "Use the last group",
          "Ignore empty values without reporting"
        ],
        "correct": 1,
        "explanation": "Total sum and count preserve each observation\u2019s weight."
      },
      {
        "question": "What must happen after successful JSON parsing?",
        "options": [
          "Assume all fields exist",
          "Validate the expected schema",
          "Skip errors",
          "Convert everything to strings"
        ],
        "correct": 1,
        "explanation": "Syntax validity does not establish the data contract."
      }
    ],
    "jobPrep": false,
    "outcomes": [
      "Model rows with lists and dictionaries",
      "Write functions with explicit contracts",
      "Handle malformed input without hiding errors",
      "Aggregate clean data and verify results"
    ]
  },
  {
    "id": "sql-foundations",
    "title": "SQL foundations \u2014 querying, joins, constraints and transactions",
    "track": "DATABASE",
    "level": "Foundation",
    "why": "Use a disposable PostgreSQL practice database. Run each example as its own transaction; ROLLBACK removes its temporary exercise changes. Read the expected rows before executing.",
    "source": "https://www.postgresql.org/docs/current/tutorial.html",
    "lessons": [
      {
        "title": "Rows, predicates and NULL",
        "expectedOutput": "student | score\nAsha | 80\nChen | 60\n\nstudent\nBilal",
        "concept": "A table stores rows with named columns. SELECT chooses the columns to return, FROM chooses the table and WHERE keeps rows that match a condition. Use ORDER BY to control the result order.\n\nNULL means a value is missing or unknown. Use IS NULL to find missing scores. A comparison such as score >= 60 gives an unknown result for a missing score, so WHERE leaves that row out.",
        "example": "BEGIN;\nCREATE TEMP TABLE scores (student text, score integer);\nINSERT INTO scores VALUES ('Asha', 80), ('Bilal', NULL), ('Chen', 60);\nSELECT student, score FROM scores WHERE score >= 60 ORDER BY score DESC, student;\n-- Asha | 80\n-- Chen | 60\nSELECT student FROM scores WHERE score IS NULL;\n-- Bilal\nROLLBACK;",
        "walkthrough": "The first predicate includes eighty and sixty, while the null row evaluates to unknown. ORDER BY puts eighty first. The second query specifically selects missing scores. ROLLBACK undoes the temporary table creation and inserts in this transaction, so this self-contained exercise can be repeated.",
        "exercise": "Return students whose score is below seventy or is missing. Predict why score != NULL cannot select Bilal.",
        "solutionHint": "Use OR with IS NULL. A comparison with NULL gives an unknown result, and WHERE keeps rows only when the test is true.",
        "pitfalls": [
          "WHERE score = NULL never selects a null score.",
          "Without ORDER BY, output row order is unspecified."
        ],
        "solution": "BEGIN;\nCREATE TEMP TABLE scores (student text, score integer);\nINSERT INTO scores VALUES ('Asha', 80), ('Bilal', NULL), ('Chen', 60);\n\nSELECT student, score\nFROM scores\nWHERE score < 70 OR score IS NULL\nORDER BY student;\nROLLBACK;\n\n-- student | score\n-- Bilal | NULL\n-- Chen | 60"
      },
      {
        "title": "Keys and constraints express data invariants",
        "expectedOutput": "learner_id | course_id | score\n1 | 10 | NULL",
        "concept": "A primary key identifies each row. A foreign key checks that a related row exists. A CHECK constraint enforces a rule about the row, such as a score between 0 and 100.\n\nHere, a pair of learner and course IDs is the primary key. A learner can enroll in several courses, and each pair can occur only once. An enrollment can have a NULL score until it is graded.",
        "example": "BEGIN;\nCREATE TEMP TABLE learners (id integer PRIMARY KEY, name text NOT NULL);\nCREATE TEMP TABLE courses (id integer PRIMARY KEY, title text NOT NULL);\nCREATE TEMP TABLE enrollments (\n  learner_id integer REFERENCES learners(id),\n  course_id integer REFERENCES courses(id),\n  score integer CHECK (score BETWEEN 0 AND 100),\n  PRIMARY KEY (learner_id, course_id)\n);\nINSERT INTO learners VALUES (1, 'Asha');\nINSERT INTO courses VALUES (10, 'SQL');\nINSERT INTO enrollments VALUES (1, 10, NULL);\nSELECT * FROM enrollments; -- 1 | 10 | NULL\nROLLBACK;",
        "walkthrough": "The composite primary key requires both identifiers and prevents the same pair from appearing twice. Each foreign key independently verifies its parent. NULL is allowed for score because a new enrollment may be ungraded. If every enrollment required a score, the column would also need NOT NULL.",
        "exercise": "Try a repeated learner-course pair, a missing learner and a score of 101 for a new pair. Run one statement at a time in the same PostgreSQL session. After each error, roll back to the savepoint and check which enrollments remain.",
        "solutionHint": "Add a second course to test the score using a new pair. A duplicate, an unknown learner and an out-of-range score should each trigger a different constraint.",
        "pitfalls": [
          "A pre-insert existence query alone does not prevent concurrent duplicates.",
          "A CHECK constraint alone does not imply NOT NULL."
        ],
        "solution": "BEGIN;\nCREATE TEMP TABLE learners (id integer PRIMARY KEY, name text NOT NULL);\nCREATE TEMP TABLE courses (id integer PRIMARY KEY, title text NOT NULL);\nCREATE TEMP TABLE enrollments (\n  learner_id integer REFERENCES learners(id),\n  course_id integer REFERENCES courses(id),\n  score integer CHECK (score BETWEEN 0 AND 100),\n  PRIMARY KEY (learner_id, course_id)\n);\nINSERT INTO learners VALUES (1, 'Asha');\nINSERT INTO courses VALUES (10, 'SQL');\nINSERT INTO enrollments VALUES (1, 10, NULL);\n\nINSERT INTO courses VALUES (20, 'Python');\n\nSAVEPOINT probe;\n-- Duplicate key (23505)\nINSERT INTO enrollments VALUES (1, 10, 50);\nROLLBACK TO SAVEPOINT probe;\n\n-- Foreign key (23503)\nINSERT INTO enrollments VALUES (99, 10, 50);\nROLLBACK TO SAVEPOINT probe;\n\n-- Score check (23514)\nINSERT INTO enrollments VALUES (1, 20, 101);\nROLLBACK TO SAVEPOINT probe;\n\nSELECT learner_id, course_id, score FROM enrollments ORDER BY learner_id, course_id;\nROLLBACK;\n\n-- learner_id | course_id | score\n-- 1 | 10 | NULL"
      },
      {
        "title": "Inner and left joins \u2014 preserve the intended population",
        "expectedOutput": "name | score\nAsha | 80\nBilal | NULL",
        "concept": "An inner join keeps pairs of rows that match. A left join also keeps every row from the left table and fills missing right-side columns with NULL. Start with learners if the report should include people with no attempts.\n\nPut the score requirement in ON to decide which attempts match while keeping all learners. Put it in WHERE when the report should drop rows without a passing attempt.",
        "example": "BEGIN;\nCREATE TEMP TABLE learners (id integer, name text);\nCREATE TEMP TABLE attempts (learner_id integer, score integer);\nINSERT INTO learners VALUES (1,'Asha'), (2,'Bilal');\nINSERT INTO attempts VALUES (1,80), (1,40);\nSELECT l.name, a.score\nFROM learners l\nLEFT JOIN attempts a ON a.learner_id=l.id AND a.score >= 60\nORDER BY l.name;\n-- Asha  | 80\n-- Bilal | NULL\nROLLBACK;",
        "walkthrough": "The ON clause matches only passing attempts. Asha has one matching attempt, so eighty appears. Bilal has none, but the left join preserves him. Moving a.score >= 60 into WHERE would remove Bilal because NULL >= 60 is unknown. The correct placement follows the reporting requirement.",
        "exercise": "Return every learner and all of their attempts. Then return one row per learner showing the number of attempts, including zero.",
        "solutionHint": "For the second query, group by learner identity and count a non-null right-side identifier.",
        "pitfalls": [
          "COUNT(*) after a left join counts the preserved unmatched row.",
          "Joining two independent one-to-many tables can multiply both sets of rows."
        ],
        "solution": "BEGIN;\nCREATE TEMP TABLE learners (id integer, name text);\nCREATE TEMP TABLE attempts (learner_id integer, score integer);\nINSERT INTO learners VALUES (1,'Asha'), (2,'Bilal');\nINSERT INTO attempts VALUES (1,80), (1,40);\n\nSELECT l.name, a.score\nFROM learners l LEFT JOIN attempts a ON a.learner_id = l.id\nORDER BY l.id, a.score DESC;\n\nSELECT l.id, l.name, COUNT(a.learner_id) AS attempt_count\nFROM learners l LEFT JOIN attempts a ON a.learner_id = l.id\nGROUP BY l.id, l.name\nORDER BY l.id;\nROLLBACK;\n\n-- name | score\n-- Asha | 80\n-- Asha | 40\n-- Bilal | NULL\n-- \n-- id | name | attempt_count\n-- 1 | Asha | 2\n-- 2 | Bilal | 0"
      },
      {
        "title": "Aggregation, HAVING and weighted results",
        "expectedOutput": "course | rows | graded | mean\npython | 2 | 1 | 40.00\nsql | 2 | 2 | 90.00\n\noverall\n73.33",
        "concept": "GROUP BY collects related rows. COUNT, SUM and AVG calculate one value per group. WHERE filters rows before grouping and HAVING filters the resulting groups.\n\nCOUNT(*) counts every row. COUNT(score) and AVG(score) use only known grades. Compute the overall mean from the individual scores or their combined sum and count. Averaging course means gives each course the same weight regardless of its size.",
        "example": "BEGIN;\nCREATE TEMP TABLE attempts(course text, score integer);\nINSERT INTO attempts VALUES ('sql',80),('sql',100),('python',40),('python',NULL);\nSELECT course, COUNT(*) AS rows, COUNT(score) AS graded, ROUND(AVG(score), 2) AS mean\nFROM attempts\nGROUP BY course\nHAVING COUNT(score) >= 1\nORDER BY course;\n-- python | 2 | 1 | 40.00\n-- sql    | 2 | 2 | 90.00\nSELECT ROUND(SUM(score)::numeric / COUNT(score), 2) AS overall FROM attempts;\n-- 73.33\nROLLBACK;",
        "walkthrough": "There are four rows but three grades. Python's missing grade is excluded from AVG. The overall graded average is (80 + 100 + 40) / 3, about 73.33. Averaging the two course means gives 65, which weights the one-grade course as heavily as the two-grade course.",
        "exercise": "Show only courses with at least two graded attempts and a mean of at least seventy. Explain why those conditions belong in HAVING.",
        "solutionHint": "Both conditions depend on aggregate results. Keep missing-grade policy explicit.",
        "pitfalls": [
          "AVG(COALESCE(score,0)) changes the denominator and meaning.",
          "Integer division can truncate a manually computed mean; cast to numeric."
        ],
        "solution": "BEGIN;\nCREATE TEMP TABLE attempts(course text, score integer);\nINSERT INTO attempts VALUES ('sql',80),('sql',100),('python',40),('python',NULL);\n\nSELECT course, ROUND(AVG(score), 2) AS mean\nFROM attempts\nGROUP BY course\nHAVING COUNT(score) >= 2 AND AVG(score) >= 70\nORDER BY course;\nROLLBACK;\n\n-- course | mean\n-- sql | 90.00"
      },
      {
        "title": "Capstone \u2014 atomic first-completion XP",
        "expectedOutput": "xp\n20",
        "concept": "A transaction groups related changes so they succeed or roll back together. Use it to record a completion and award XP as one operation. The learner and lesson IDs uniquely identify the completion.\n\nINSERT ... ON CONFLICT DO NOTHING skips an existing completion. RETURNING gives the learner ID when the insert succeeds. The update uses that ID to award XP once per lesson.",
        "example": "BEGIN;\nCREATE TEMP TABLE learners(id integer PRIMARY KEY, xp integer NOT NULL DEFAULT 0);\nCREATE TEMP TABLE completions(\n  learner_id integer REFERENCES learners(id),\n  lesson_id text,\n  PRIMARY KEY(learner_id, lesson_id)\n);\nINSERT INTO learners(id) VALUES(1);\nWITH added AS (\n  INSERT INTO completions VALUES(1,'transactions')\n  ON CONFLICT DO NOTHING\n  RETURNING learner_id\n)\nUPDATE learners SET xp=xp+20 WHERE id IN (SELECT learner_id FROM added);\nSELECT xp FROM learners WHERE id=1; -- 20\n-- Repeat the WITH ... UPDATE statement: xp stays 20.\nROLLBACK;",
        "walkthrough": "On the first execution, the insert returns learner 1 and the update adds twenty. On a retry, the primary key conflict produces no returned row, so the update targets nobody. The insertion and update belong to the same statement and transaction. This prevents a retry from independently incrementing XP.",
        "exercise": "Run the award statement twice for the same lesson and once for a second lesson. Expect forty XP. Describe what happens if the transaction rolls back after the first statement.",
        "solutionHint": "Rollback removes both the inserted completion and its XP update. A later retry can create the event again because the aborted transaction never committed.",
        "pitfalls": [
          "Checking completion first and incrementing later introduces a race.",
          "Deleting the unique event history can permit an unintended second award."
        ],
        "solution": "BEGIN;\nCREATE TEMP TABLE learners(id integer PRIMARY KEY, xp integer NOT NULL DEFAULT 0);\nCREATE TEMP TABLE completions(\n  learner_id integer REFERENCES learners(id),\n  lesson_id text,\n  PRIMARY KEY(learner_id, lesson_id)\n);\nINSERT INTO learners(id) VALUES(1);\n\nWITH added AS (\n  INSERT INTO completions VALUES(1,'transactions')\n  ON CONFLICT DO NOTHING\n  RETURNING learner_id\n)\nUPDATE learners SET xp=xp+20 WHERE id IN (SELECT learner_id FROM added);\n\n-- Repeat the same completion.\nWITH added AS (\n  INSERT INTO completions VALUES(1,'transactions')\n  ON CONFLICT DO NOTHING\n  RETURNING learner_id\n)\nUPDATE learners SET xp=xp+20 WHERE id IN (SELECT learner_id FROM added);\n\n-- Award a different completion.\nWITH added AS (\n  INSERT INTO completions VALUES(1,'joins')\n  ON CONFLICT DO NOTHING\n  RETURNING learner_id\n)\nUPDATE learners SET xp=xp+20 WHERE id IN (SELECT learner_id FROM added);\n\nSELECT xp FROM learners WHERE id = 1;\nROLLBACK;\n\n-- xp\n-- 40"
      }
    ],
    "quiz": [
      {
        "question": "Which predicate selects missing grades?",
        "options": [
          "score = NULL",
          "score IS NULL",
          "score != NULL",
          "score = 0"
        ],
        "correct": 1,
        "explanation": "IS NULL tests missingness directly; ordinary equality with NULL evaluates to unknown."
      },
      {
        "question": "How do you count matched right-side rows after a LEFT JOIN?",
        "options": [
          "Always COUNT(*)",
          "COUNT of a non-null right-side key",
          "SUM of learner IDs",
          "Count selected columns"
        ],
        "correct": 1,
        "explanation": "Unmatched left rows exist in the result but their right-side key is NULL, which COUNT(column) excludes."
      },
      {
        "question": "Where does a group-average filter belong?",
        "options": [
          "ON only",
          "WHERE AVG(score)",
          "HAVING AVG(score)",
          "ORDER BY only"
        ],
        "correct": 2,
        "explanation": "HAVING filters aggregate groups after grouping."
      },
      {
        "question": "Why does ON CONFLICT DO NOTHING RETURNING help retry safety?",
        "options": [
          "It returns all rows",
          "Only a new insertion returns the event to award",
          "It disables constraints",
          "It commits unrelated transactions"
        ],
        "correct": 1,
        "explanation": "The update is driven by a newly inserted event; duplicates return no event to award."
      }
    ],
    "jobPrep": false,
    "outcomes": [
      "Select and filter rows with explicit NULL handling",
      "Choose join semantics and prevent duplicate aggregation",
      "Enforce relational integrity with constraints",
      "Reason about transaction boundaries and idempotent writes"
    ]
  }
];

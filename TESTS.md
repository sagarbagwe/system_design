# Verification report

18 December 2026 · Linux x86-64 · Node.js 24.22.3 · npm 11.19.1 · Chromium 156.0.8078.79 · OpenJDK 21.0.13 · Go 1.27.5

| Check | Result |
| --- | --- |
| Dependency lock | A clean-directory npm ci dry run resolved the lockfile. The production dependency audit reported zero known vulnerabilities at check time. |
| Production build | Next.js compiled the app and passed TypeScript checking. The production server responded with HTTP 200 and the DesignLab dashboard on its non-loopback interface. |
| ESLint | Passed without errors or warnings. |
| Course integrity | 155 unique routes, 30 cases with 450 total prompts, 45 minutes per case, 32 quizzes with distinct choices, and 7-, 14- and 30-day plans. Checked source IDs, usage, example presence, diagram paths and hop counts. |
| Teaching references | 105 linked entries returned source content during the research pass. Claims were reviewed against selected passages, with important qualifications recorded in the research notes. |
| Standalone programs | 16 Java sources compiled and ran with assertions enabled. Both Go programs ran successfully. Also checked launching the Parking Lot example through the README’s Java source-file command. |
| Browser | 23 of 23 Playwright tests passed against the updated production build in Chromium (1.1 minutes). The suite collects page exceptions and browser console errors as failures. |

## Browser coverage

- Visited all 14 sidebar destinations and navigated through browser history, title search, direct page links and study filters.
- Checked each lesson deep link for its expected page title. Loaded every topic in the architecture playground and inspected generated read and write sequence labels for every design case.
- Tested node selection, zoom, pan, diagram stepping, failure discussion, schema view, hashing, load balancing, replication, Kafka assignment, source code tabs and all fifteen steps of the wallet case.
- Checked persistence after refresh for theme, completion, saved lessons, notes, walkthrough step, quiz state and a paused interview. Exercised export, malformed import rejection and valid import.
- Checked quiz explanation visibility, retry, weak-topic removal, flashcard feedback and mobile note creation and deletion.
- Exercised mock difficulty selection, hints, answer recovery, pause, resume, simulated deadline expiry, rubric totals, debrief history and timed speaking.
- Checked document widths across 19 routes at 360, 768 and 1366 CSS pixels. Also reviewed rendered screenshots of the dashboard, lesson, walkthrough and diagram layouts at desktop, tablet and phone sizes.

## Daily review release

- Checked all 155 prompts and answers for presence. Tested interval changes, early retries, leap day, year rollover, duplicate ratings and malformed review data.
- Verified the daily round resumes after refresh, includes a missed card the following day and survives a backup round trip. Imported an older backup and confirmed it clears newer review and walkthrough state.
- Exercised keyboard search, bookmarked object design cards, high-level design questions, and a running or paused interview away from the mock page. Verified timer expiry opens a debrief link.
- An additional 360-pixel check covered the Due now filter across a simulated day change and keyboard search for “LLD cache”.

## Interpretation

The tests verify running features, links, basic data consistency and selected edge cases. They do not validate real-world capacity figures, certify every algorithm, prove production fault tolerance, test accessibility with assistive technology, or exercise other browser engines. The source checker verifies retrieval and detects many empty responses. It cannot determine whether a claim is true. Review the linked material if a version-specific behavior matters.

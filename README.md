# DesignLab

[Open DesignLab](https://designlab-snowy.vercel.app) · [Start a daily review](https://designlab-snowy.vercel.app/flashcards?mode=daily)

A personal system design interview workbook built with Next.js, React, TypeScript, Tailwind CSS, Lucide and React Flow. The course and Java/Go sources ship with the app. No sign-in, remote database, AI subscription, or API key is required.

## Start locally

Use Node.js 22 LTS or newer and npm. The verified environment used Node 24.22.3 and npm 11.19.1. Unzip the source archive, open a terminal in the directory containing this README, and run the following commands.

```sh
npm ci
npm run dev
```

Open [DesignLab on localhost](http://localhost:3000). For a production server, stop the development process first.

```sh
npm run build
npm start
```

To deploy on a Node-capable Next.js host, set the project root to this folder, install from the lockfile, use the build command above, and serve with the production start command. Next.js handles the nested URLs. The project uses dynamic routes and needs a Next.js runtime. The bundled fonts and diagrams require no external loading. Source links require internet access.

## A first study session

1. Start **Load Balancing**. Step through the graph, disable a backend and send a few requests. Work out the capacity that remains after failure.
2. Open **Interview** and practice a 30-second explanation. The timer hides the sample while you speak. Follow with a two-minute explanation that includes a concrete failure. No microphone is used.
3. Save a note, run the quiz, and mark the lesson complete. Review the change in **Progress Tracker**.
4. Open **High Level Design → URL Shortener**. Make your own estimate before comparing assumptions. Step 8 shows the initial architecture. Step 11 introduces the scaled paths. Each case remembers your last step.
5. Choose **Mock Interviews** to spend 45 minutes on a random or selected case. Pause explicitly if you need to stop. At the end, compare your responses with the samples and score all six dimensions. Saving the assessment adds an interview note and score history.
6. For a coding session, open **Low Level Design → LRU Cache → Implementation**. Download the Java or Go file, run the included checks, and explain why a cache read needs synchronization.

## What is included

| Area | Study material |
| --- | --- |
| Fundamentals | 90 lessons across networking, databases, caching, distributed systems, messaging, infrastructure and security |
| High Level Design | 30 hypothetical 45-minute cases with 15 steps each, capacity assumptions, contracts, schemas, alternative designs and case-specific recovery questions |
| Low Level Design | 6 modeling lessons, 16 object design exercises, 16 self-contained Java examples and Go variants for the LRU cache and token bucket |
| Design Patterns | 13 patterns with examples, costs and follow-up questions |
| Playground | Clickable React Flow paths, pan, zoom, sequences, failure discussion, class relationships and schema views. Interactive labs cover traffic distribution, replication lag, sharding, hashing and consumer assignment. |
| Practice | 155 question-bank prompts, 155 flashcards with spaced review, 32 multiple-choice questions, a daily rotation, comparisons, revision notes and timed self-assessment |
| Planning | 7-, 14- and 30-day curated plans with four activities per day, bookmarks, streaks, weak topics and notes |

Use Ctrl+K or Command+K for search. Try “HLD URL shortener” or “LLD cache”. Use the arrow keys to select a result and Enter to open it. Select the profile control to change your target, set a display name or back up your learning history. The moon button switches themes. On small screens the menu button opens navigation. The dashboard recommends an unfinished lesson, then flagged material, then another unfinished item.

## Daily review

Open **Daily review** from the dashboard, Flashcards or Progress Tracker. Answer aloud, reveal the sample, then choose **Got it** or **Review again**. A round has up to five cards. It saves the current set and your ratings until the local day changes. It draws on weak and due topics first, then lessons you completed, bookmarked or visited, and finally the wider catalog.

Successful reviews increase the interval through 1, 3, 7, 14 and 30 days. An early success keeps the scheduled date. A miss resets the interval to one day. Quiz attempts, self-scored interviews and manual flashcard ratings also update the schedule. Use **Flashcards → Due now** for the whole backlog or **Bookmarks** to focus on saved lessons.

A running mock shows its countdown in the header when you open another page. Select the timer to return, or the debrief link after time runs out. Leaving the interview page keeps the clock running unless you pause first.

## Persistence and privacy

The app stores one personal record in browser local storage under `designlab.study.v1`. Data remains on that browser and origin. The app does not send answers or notes to an AI service. Avoid entering credentials or sensitive employer data. Shared browser profiles share a study record. Clearing site data, leaving private browsing, or changing origin can make that record unavailable.

**Settings → Export** downloads a JSON backup. **Import** validates a DesignLab backup and asks before replacing the record. Back up before changing hosts or devices. Browser quota applies to notes and interview answers. Timers use the device clock. A running interview expires even when the page is closed, and its debrief appears when you return. A study streak counts local calendar days with completed or practiced work, including written notes. A missed quiz, a card marked for review, or a mock score below 18/30 flags the relevant topic. This threshold is a study aid, independent of any employer's hiring criteria.

## Development and verification

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The Playwright configuration starts a local production server on port 3211. To use an installed Chromium, set `CHROMIUM_PATH` to its executable path. To test an existing server, set `LAB_URL` to its origin. Browser tests use isolated profiles. The source audit is optional and uses Python 3, curl and, for PDF extraction, pdftotext.

```sh
python3 scripts/check-sources.py
python3 scripts/check-sources.py raft kafka iso
```

To compile the Java samples and run all Java and Go checks, put a JDK 21 and a modern Go compiler on your PATH. Each Go example is a separate executable.

```sh
bash scripts/examples.sh
java -ea examples/ParkingLot.java
go run examples/TokenBucket.go
```

## Editing the course

- Edit the plain-text records in [content](content). The fields for each record are defined by [the catalog builder](scripts/catalog.mjs). Each row uses a vertical bar separator. A line beginning with # sets the group and level. A double slash starts a comment line. Literal backslash-n sequences create line breaks in snippets.
- For a case, keep the title consistent across the case, follow-up and message files. A greater-than sign separates hops. A tilde separates paths. Each message sequence has one fewer action than nodes. The catalog builder checks the counts.
- Each exercise loads its matching source from [examples](examples). Run `npm run catalog` after edits during development. Dev startup, tests and the production build regenerate the bundled catalog automatically.
- [Research notes](RESEARCH.md) collect the 105 source links and clarify what the cited resources support. [Verification](TESTS.md) records executed checks. [Build log](PROGRESS.md) tracks the implementation.

## Limitations and next work

- The interviewer is a curated question bank with progressive hints and self-scoring. It does not transcribe, dynamically grade, or record speech. More adaptive follow-ups would require an explicitly configured evaluator and a privacy policy.
- Diagrams are interactive teaching models. They trace selected paths and failure discussions. They do not simulate a live cluster, model every return packet or provide a general-purpose diagram editor.
- Short lesson snippets include illustrative fragments and pseudocode. Only the downloadable exercises are standalone programs. They model interview-scale behavior with in-memory state, simplified device adapters and example assertions. The chess exercise covers legal moves and mate detection but omits draw adjudication by repetition, material or move count.
- Study plans select a practical subset of the catalog. Durations include diagram exploration and spoken rehearsal. Workloads and latency targets in design problems are practice assumptions.
- The current version is single-user and browser-local. Potential improvements include optional authenticated synchronization, additional scenario quizzes, deeper concurrency tests for the samples, and a device and browser matrix beyond Chromium.

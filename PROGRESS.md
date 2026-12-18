# DesignLab build log
18 December 2026 · personal learning workspace

- [x] Read the brief, inspect the blank workspace and confirm a private HTTP preview is available.
- [x] Choose Next.js App Router, React Flow, local fonts, and a portable browser-based study record. Use deterministic practice without an API key.
- [x] Audit teaching sources and align the topic index with the brief.
- [x] Build responsive navigation, dashboard, and learner state.
- [x] Write fundamentals, interview cases, object design material, and executable examples.
- [x] Add interactive diagrams, rehearsal, practice, revision, and plans.
- [x] Build, lint, run content and browser checks, and review layouts.
- [x] Document delivery, limits, and next steps.

## Research and implementation

- Checked 91 source URLs and inspected claims in the source text. Switched RabbitMQ citations to the project's official raw documentation after its public site returned a browser challenge. Updated redirect-only citations to final destinations.
- Authored the six fundamentals tracks, six object design lessons, thirteen patterns, sixteen object exercises, and thirty distributed design cases. Each case uses fifteen timed steps with explicit workload assumptions.
- Added a React Flow viewer, classroom simulations, practice questions, a timed mock, and three study plans. Saved state is origin-specific with a portable JSON backup.
- Compiled Java using the JDK compiler module and exercised the examples with assertions enabled. Verified the downloaded Go toolchain checksum before running both Go variants.
- Fixed a React Flow version mismatch and moved learner-state hydration to an external store. The first responsive sweep covered eighteen routes at three viewport widths. Revised an ambiguous quiz test locator after it also matched the prompt, and confirmed the rerun passed.
- Expanded the catalog from 91 to 105 source links. Added documented engineering examples, case-specific follow-ups, labeled sequence actions, timed speaking practice and a vertical layout for narrow screens.
- After the initial 16-test pass, added per-case position persistence and kept quiz feedback visible when practicing filtered questions. Corrected a misplaced reset in the interview setup handler. The final build, lint, content suite, 18 browser tests and 18 standalone program checks passed.
- Started the Next.js production service on the private Cloud preview with restart on wake. Verified the application title and dashboard on the machine's non-loopback interface. Packaged source, environment-independent setup instructions, references and test results, and checked the ZIP contents.

## Daily review and interview improvements

- Reviewed the deployed dashboard, lesson, flashcard and progress views in Chromium at desktop and phone widths.
- Expanded flashcards from 109 to 155, rewrote the 30 high-level design answers to address their prompts, and added bookmark and due-date filters.
- Added up to five daily recall cards with local scheduling, per-card ratings, saved round state and links to revisit answers.
- Improved keyboard search and kept the mock interview countdown and debrief accessible across pages.
- Preserved older study records and fixed backup replacement so omitted walkthrough and review fields no longer retain previous data.

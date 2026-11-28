# Tester Checks, Project Folders, push_swap Tab, Exam 02 Tips: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** three additions the author asked for on 2026-11-29:
1. Exam 02: browse every subject's reference `.c` file, with tips for each exercise.
2. A push_swap project tab built around the author's simulator.
3. The checks of well-known community testers (Tripouille's libftTester, printfTester and gnlTester) as labelled tests, plus loading a whole project folder to run every test at once.

**Spec:** the author's message of 2026-11-29 with the three testers, the push_swap subject (v1.2), the simulator snippet and the Exam 02 repository.

## Decisions

**Exam 02**
- **Tips:** every exercise gets 2 to 4 tips, written by us: the key idea, the traps graders test, and what to watch in the visualizer.
- **Subjects tab:** the terminal panel gets a second tab, Subjects. It lists the 56 exercises by level. Picking one shows its subject, its tips, a button that reveals the reference `.c`, and "Practise this one".
- **New commands:** `tips`; `solution`, which only shows the code if typed twice.
- **Rules:**
  - The real exam shows neither tips nor solutions.
  - The solution comes from alexhiguera's MIT repo and is credited.

**push_swap**
- **The tab:** a fourth project tab beside libft, ft_printf and get_next_line. It opens the author's simulator, ported to a CSP-safe module (`src/pushswap.js`) and styled with the app's theme tokens, with the credit "monorall & amrelhaj" kept.
- **What the simulator keeps:**
  - the operations exactly as in the subject;
  - the scenarios (the official example, the optimized one, three numbers);
  - Selection, Chunk, Radix and Adaptive (picked by disorder: below 0.2 selection, below 0.5 chunk, otherwise radix);
  - the disorder metric;
  - play, step, scrub and speed;
  - manual operations.
- **What it adds:**
  - **"Your numbers":** parsed like the subject, so not integers, out of range or duplicates gives `Error`;
  - **"Your operations":** paste `push_swap` output to replay it, with a checker result of OK or KO;
  - **a `--bench`-like summary:** the disorder %, the total and the count of each operation;
  - **the subject's benchmark targets,** for 100 and 500 numbers;
  - **random inputs of 5, 100 or 500 numbers.**
- **Large inputs:** more than 20 numbers are drawn as bars (width by rank) instead of number tiles, so 500 still fits.

**Testers**
- **No copying:** the testers have no licence, so we copy no file, input or wording.
- **Our own tests, same checks:** we add tests that cover the same checks with our own inputs, grouped as "tester" labels. The docs credit Tripouille for the checklists.
- **The interpreter gains `__expect_alloc(ptr, size, label)`:** the pointer must be the start of a live heap block of exactly that many bytes, as Tripouille's `mcheck` and the moulinette check.
- **libft:** exact sizes for calloc, strdup, substr, strjoin, strtrim, itoa, split (the array and each word), strmapi, lstnew and lstmap; plus the edge cases those testers cover that ours do not.
- **ft_printf:** more values per conversion (zero, negative, limits, several in one format).
- **get_next_line:** more file shapes (only newlines, a line of exactly BUFFER_SIZE, BUFFER_SIZE ± 1, a long line without a newline, alternating) at BUFFER_SIZE 1, 42 and 10 000; the bonus with three files read in turns.

**Project folders**
- **Loading:** "Load a project folder" (`<input type=file webkitdirectory>`) reads `.c`, `.h` and `Makefile` files in the browser only. The project is detected from its header (`libft.h`, `ft_printf.h`, `get_next_line.h`), and files map to exercises by name (`fileOf`).
- **Before anything is replaced:** a summary of the files that will replace saved code; the replaced code is kept so it can be undone.
- **After importing:** every test of the project runs in the worker, and a report lists each file with its passing and failing labels. Clicking a file opens that exercise.

## Global Constraints
- No dependencies, no build step, CSP unchanged, nothing leaves the browser.
- Every new test passes on the reference solutions (the author's files), and the existing tests stay green.

## Review Focus
1. **A folder with an unrelated file** (`main.c`, `test.c`, `a.out`): it is listed as "not part of the exercises", never imported.
2. **A folder from another project, or without its header:** say which header was expected, and import nothing.
3. **Pasted operations with an unknown word or a trailing space:** `Error`, like the checker.
4. **Numbers like `+5`, `-0`, `2147483648` and duplicates:** follow the subject (`+5` is 5, `2147483648` is an error, duplicates are an error).
5. **An exact-size check on `NULL`:** the check fails with a clear message, and the test does not crash.

---

### Task 1: Exam 02 tips and subjects browser
- [ ] `src/exam02tips.js`: `EXAM_TIPS = { [name]: string[] }` for all 56. A test checks every exercise has 2 to 4 tips and none contains C code (`guardReply` leaves it unchanged).
- [ ] `exam.js`: the `tips` and `solution` commands, and a Subjects tab in the exam panel. Check in the browser, then commit.

### Task 2: push_swap tab
- [ ] `src/pushswap-core.js` (pure functions): `apply`, `disorder`, `isSorted`, `selectionSort`, `chunkSort`, `radixSort`, `adaptiveSort`, `parseNumbers(text) → number[] | "Error"`, `parseOps(text) → string[] | "Error"`, `bench(ops)`.
  - Tests: the subject's 12-operation example sorts; every strategy sorts 100 random numbers; adaptive picks by disorder; the parsers follow Review Focus 3 and 4.
- [ ] `src/pushswap.js`: the view (tiles or bars). `index.html`: the project tab. CSS scoped under `.ps`. Check in the browser, then commit.

### Task 3: tester checks
- [ ] Interpreter: `__expect_alloc`, with tests (exact, wrong size, NULL, an interior pointer).
- [ ] The new tests in `libft.js` / `packs.js`, marked `group: "tester"`, shown as a small "tester" tag. Every reference passes them. Commit.

### Task 4: project folders
- [ ] `src/importer.js`: `planImport(files) → { pack, matches: [{ id, file, code }], ignored: [], missing: [], error? }`.
  - Tests: a libft folder maps 45 files; the printf and gnl folders map; a folder without a header gives an error; stray files are ignored.
- [ ] UI: the button, the confirmation with undo, and the report. Check in the browser with the author's real project folders (from the uploads), then commit.

### Task 5: docs, README, push

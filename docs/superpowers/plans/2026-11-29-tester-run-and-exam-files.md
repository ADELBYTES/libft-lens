# Tester Run with OK/KO, and the Exam 02 Files: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** two things the author asked for on 2026-11-29:
1. Run a whole project's tests automatically, the way community testers do: one line per function, every check numbered and marked OK or KO.
2. The Exam 02 exercises as a file selector that mirrors alexhiguera's repository, so students can open each level, exercise and file.

**Spec:** the author's message of 2026-11-29 ("the testers run the tests in an automated way with ok ko signs i want the same… add the exam02 questions as shown in alex higuera as a file selector").

## Decisions

**The tester run**
- **The marks:**
  - every `__expect_*` check in a test is one numbered mark, counted across all the function's tests in order: `1.OK 2.OK 3.KO`;
  - exact-size malloc checks show as `MOK`/`MKO`;
  - a leak at the end of a test adds `LEAKS.KO`;
  - a test that crashes before its checks shows `CRASH`.
- **Header and Makefile checks** count one mark each.
- **"Run the tester"** sits beside "Load a project folder". It opens a terminal-style window that runs the current project's files one at a time with your saved code, and adds each line as soon as that file is done.
  - An exercise you have not started shows `not written yet` and is not run.
  - The last line is the score.
- **Interacting:**
  - click a `KO` to see its message under the line, with "Open this test";
  - Stop ends the run.
- **Loading a project folder** now ends in the same tester run, on the imported files, with Undo kept.
- **The worker's summary** gains `checks: [{ ok, msg, alloc }]` and `leaked: boolean`.

**Exam 02 files**
- **The Subjects tab becomes a file selector shaped like the repository:**
  - `Level_1/` to `Level_4/` folders, one folder per exercise, and its files sorted like GitHub: the `.c`, any `.h`, `README.md` (the subject in English) and `spanish.md` (the subject in Spanish);
  - selecting a file shows it, with our tips for that exercise above and "Practise this one".
- **The Spanish subjects** come from the same MIT repository, in `src/exam02es.js`.
- **The `.c` file opens on click,** with a "try it yourself first" line on top.
- **Closed during a real exam,** as before.

## Global Constraints
- No dependencies, CSP unchanged, nothing leaves the browser. Credit alexhiguera (MIT) and Tripouille (the checklists) as before.

## Review Focus
1. **A test that crashes in its first check:** one `CRASH` mark with the message, and the line still ends.
2. **A file with an endless loop:** the run stops that file after the worker's limit, marks `TIMEOUT`, and goes on to the next file.
3. **Stop in the middle:** nothing more is appended.
4. **A function with no saved code:** `not written yet`, not counted as KO in the score.

---

### Task 1: numbered checks
- [ ] `src/worker.js`: `summarize` adds `checks` (`alloc` is true for `__expect_alloc` checks; the interpreter tags them) and `leaked`.
- [ ] `src/tester.js`: `marks(results) → [{ n, label: "OK"|"KO"|"MOK"|"MKO"|"LEAKS.KO"|"CRASH"|"TIMEOUT", ok, msg, test }]`.
- [ ] Tests: `test/tester.test.js` covers a passing function, a wrong malloc size (MKO), a leak, a crash and a timeout.

### Task 2: the tester run
- [ ] UI in `app.js` and CSS: the button, the window, streaming lines, KO details, Stop and the score; the folder import ends in it.
- [ ] Check in the browser with the author's libft folder and one broken file.

### Task 3: Exam 02 file selector
- [ ] `src/exam02es.js` (generated once from the repository) and the explorer in `exam.js`.
- [ ] Check in the browser: tree, file view, tips, Practise.

### Task 4: docs, README, push

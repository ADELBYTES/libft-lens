# push_swap as a Guided Project: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** push_swap becomes an exercise pack like libft, ft_printf and get_next_line. Each file of the reference in `projects/push_swap` is an exercise with:
- a goal and two hints;
- hidden steps (purpose, pseudo-step, blanks, code) and a starter with ▢ placeholders;
- labelled tests, the visualizer and the tester.

The header and the Makefile are exercises too. The simulator stays in the project, and its C mode runs *your* files.

**Spec:** the author's message of 2026-11-30: "implement it as same guided way as the other projects".

## Decisions

**Exercises, in this rail order (ids `ps:*`, parts in brackets)**
- [files] `push_swap.h`, `Makefile`
- [Stacks and operations] `stack.c`, `output.c`
- [Reading the input] `parse_utils.c`, `parse.c`, `msort.c`, `setup.c`
- [Sorting] `helpers.c`, `strategies.c`, `medium.c`
- [The program] `bench.c`, `main.c`

The rail starts with a **Simulator** item that opens the simulator view. The separate "push_swap sim" tab goes away; push_swap is a normal project tab with its count.

**Reference solutions**
- They are the files in `projects/push_swap`, annotated with hidden steps (our purposes and pseudo-steps).
- A test checks that each annotated solution, expanded, equals its project file without the 42 header, so the two never drift apart.

**Program tests (new)**
- **Shape:** `{ name, argv, judge(result) → { ok, msgs }, maxSteps? }`. The whole program runs from your `main` (no test driver): your files once they pass, the built-in ones otherwise.
- **The judge** checks stdout and stderr with the simulator's checker: sorted (OK/KO), the operation limits, `Error\n` on stderr, empty output, the `--bench` lines.
- **One helper,** `jobFor(test, code, library, files)`, builds the run for the page, the worker, the tester, progress checks and the Node tests.
- **The judge runs on the page,** after the worker answers (functions cannot go to a worker): `finishResult(test, summary)`.

**Function tests**
- C test drivers with `#include "push_swap.h"` and the existing `__expect_*` checks.
- A new `__expect_err(text, label)` checks stderr, the way `__expect_out` checks stdout.

**Checks**
- **The header check** gains the list of `# define`s that must exist (the eleven operation codes, the strategies, `OUT_SIZE`), and the `t_stack` and `t_ps` fields.
- **The Makefile check** gains a program variant (`program: true`): the link step must be `cc` with the flags, `-o push_swap` and every object, instead of `ar`.
- **`main`** has no catalog entry (so it is never linked into other tests). Its card shows `int main(int argc, char **argv)` and the subject's allowed functions (`read`, `write`, `malloc`, `free`, `exit`).
- **Rules:** `PACK_RULES.push_swap = { libft: true, staticHelpers: false, noGlobals: true, helperAllowed: ["read", "write", "malloc", "free", "exit"] }`.

**Simulator**
- **The C mode becomes "Your push_swap":** it builds the program from your files that pass, plus the built-in ones, and says which are which.
- **The source viewer** shows your files. A built-in file needs "Show it anyway".

## Global Constraints
- No dependencies, CSP unchanged, everything in the browser.
- The reference passes every test, its starters fail at least one, it passes the partial Norm, `cc` and subject checks, and the existing 189 tests stay green.
- norminette still passes on `projects/push_swap`.

## Review Focus
1. **A program test whose main crashes or loops:** the judge reports the crash or the step limit, never a false OK.
2. **A starter `main.c` with placeholders:** it compiles, the program tests fail clearly, and nothing hangs.
3. **Names like `same`, `at`, `rotate` and `msort` in the catalog:** they must not be linked into libft, Free code or Exam 02 code (`linkable` is per pack; Free code only links what it calls and does not define).
4. **The tester on push_swap:** program tests show one mark each.
5. **The simulator with only some of your files passing:** the mix still links, and says which files are yours.

---

### Task 1: program tests and stderr checks
`src/project.js` (`jobFor`, `finishResult`), `src/interp.js` (`__expect_err`), app, tester and progress wiring, and `test/exercises.test.js` uses `jobFor`/`finishResult`. Tests: a sample program test with a judge, and `__expect_err`.

### Task 2: content
`src/pushswap-pack.js`: CATALOG_PS, ORDER_PS, TESTS_PS, EX_PS (goals, hints, annotated solutions generated once from `projects/push_swap` with our step specs). Merged in `libft.js` and `exercises.js`; PACK_PARTS gains the four parts.

### Task 3: header and Makefile checks for a program
`src/projectfiles.js`: `ps:push_swap.h` and `ps:Makefile` specs. Tests in `test/projectfiles.test.js`.

### Task 4: UI
Rail Simulator item, pack tab, card guards for `main`, the simulator's "Your push_swap" mode.

### Task 5: verify, docs, push

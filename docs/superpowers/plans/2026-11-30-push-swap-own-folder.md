# Test a push_swap Folder With Its Own File Names: Implementation Plan

**Goal:** "Load a project folder" tests a student's whole push_swap, whatever its files are called.

**Spec:** the author's "Yes, add it" (2026-11-30) to: "Should the folder loader also test a push_swap whose files have your own names?"

## What blocks a real project today
The interpreter rejects `float`/`double` (the disorder score is usually computed with them), `enum`, `true`/`false` and `EXIT_SUCCESS`. These are added first. `switch`, macros with arguments and unions stay unsupported and are named clearly (the Norm forbids the first two).

## Decisions
- **Which folder:** a top-level Makefile with `NAME = push_swap`, or a `push_swap.h`.
- **Linking** (`src/folder.js`): start at the file with `main` (not a bonus/checker file), then pull in every file that defines a name a linked file refers to, like linking against a library. Static functions stay private to their file. A header is included once; `"../inc/x.h"` and `<x.h>` are found by name.
- **Program tests:** the same tests as the `main.c` exercise, on their program, one at a time, with a bigger step budget. Line numbers in messages are given as `file line n`.
- **Rule checks:** per linked file, the partial Norm, what `cc -Werror` would refuse (including a call with no declaration), global variables, and functions outside `read write malloc free exit` and their own.
- **Makefile:** the existing checks, with their linked files as the sources (a subfolder with its own Makefile is its own build). `make.js` learns order-only prerequisites and `rm -r` of a folder.
- **Screen:** the import dialog lists the linked files and offers "Test the whole program"; importing files that match exercise names stays as a second button. Results look like the tester: numbered marks, then the operation counts for 100 and 500 numbers against the subject's levels.
- Nothing leaves the browser; nothing saved is changed by testing.

## Review Focus
1. A folder with a bonus `checker` that has its own `main`: it is left out.
2. A function that is called but defined in no file: one clear message, no 14 identical failures.
3. Code the interpreter cannot run (`switch`): one message naming the file and line.
4. Two files with a `static` helper of the same name: both work.
5. A program that loops forever: TIMEOUT for that test, and Stop still works.

## Tasks
1. Interpreter: float, double, enum, stdbool, EXIT_*; tests in `test/interp.test.js`.
2. `src/folder.js` (link, assemble, relocate messages, rule checks) and `make.js` fixes; tests in `test/folder.test.js`.
3. Importer detection and the dialog in `src/app.js`.
4. Docs, browser check, push.

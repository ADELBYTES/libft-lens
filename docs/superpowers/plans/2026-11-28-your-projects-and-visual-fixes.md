# Your Projects as Exercises, and Visual Fixes: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The libft, ft_printf and get_next_line packs follow the author's passed projects file by file (headers and Makefiles included). Memory animations get proper deletions without glitches. The flowchart becomes a calm outline that never overlaps.

**Architecture:**
- An exercise becomes a *file* (`kind`: `c`, `header` or `make`) that defines one or more catalog functions.
- `#include "x.h"` resolves against virtual project files. The student's header is used once it passes its checks; until then, the reference header is used.
- Headers and Makefiles are checked statically. A small `make` simulator does the Makefile checks and shows what `make` would run.
- Animations keep removed elements in the layout while they collapse, and redraw arrows from live positions every frame.

**Tech Stack:** Plain ES modules, no dependencies, `node --test`.

**Spec:** The approach was agreed in chat on 2026-11-28: "great execute as you recommended", following the recommendation that this project comes first. The Decisions section below is the spec.

## Decisions

**Content**
- **Reference solutions:** they come from the author's uploads in `scratchpad/uploads`, with the 42 file headers removed (they contain the author's login).
- **ft_lstsize:** the reference keeps the subject's prototype `int ft_lstsize(t_list *lst)`. The upload has `unsigned int`; the final report mentions this.
- **One exercise per file:**
  - libft: exercise ids stay the function names, so saved progress survives.
  - New ids: `libft.h`, `libft:Makefile`, `ft_printf.h`, `ft_print_chars`, `ft_print_numbers`, `ft_print_hex`, `ft_printf`, `ft_printf:Makefile`, `get_next_line.h`, `get_next_line_utils`, `get_next_line`, `get_next_line_bonus.h`, `get_next_line_bonus`.
  - The old `pf_*` and `gnl_*` exercises are removed.

**Packs (rail order)**
- **libft:** `libft.h`, `libft:Makefile`, then the 43 functions in the current order.
- **ft_printf:** `ft_printf.h`, `ft_print_chars`, `ft_print_numbers`, `ft_print_hex`, `ft_printf`, `ft_printf:Makefile`.
- **get_next_line:** `get_next_line.h`, `get_next_line_utils`, `get_next_line`, then the bonus part: `get_next_line_bonus.h`, `get_next_line_bonus`.
  - The bonus links the student's utils file as `get_next_line_utils_bonus.c` would be: identical code, but `get_next_line.h` resolves to the bonus header.
- **Rail part names:** `files: "Project files"`, `pf: "ft_printf"`, `gnl: "get_next_line"`, `gnlb: "Bonus · many fds"`.

**Includes and implicit declarations**
- Starters begin with the same includes as the author's files.
- A call to a catalog function needs a definition above it, a prototype, or an included header that declares it. Otherwise it is a `cc` issue: `"ft_strlen() is used without a declaration: add #include \"libft.h\" at the top."`
- The old exemption for catalog names goes away.

**Placeholders**
- Placeholders in a Makefile are `# ▢ n: purpose`; in C files and headers they stay `/* ▢ n: purpose */`.

**Animations**
- Stack frames get a fixed two-column grid, so widths never change; it drops to one column when `#mem` is narrower than 460px.
- Removed frames, heap blocks and variable rows stay in place and collapse: opacity 1 to 0 and height to 0 over `dur()`.
- Arrows follow live element positions for `dur() + 80` ms. A retargeted arrow head slides from its old end point.

**Flow**
- Fixed pixel scale (no viewBox stretching): rows 26px high, a 32px pitch, and 12px text.
- **Rows:**
  - no boxes; statements are text with a dot on an indentation guide;
  - conditions get a small diamond, loops a `↻` and returns a green dot;
  - start and end are pills.
- **Edges and labels:**
  - only the edge just taken is drawn, in the left gutter, with the token;
  - the yes/no answer appears as a badge on the active row;
  - `×n` counts are right-aligned in their own column.

## Global Constraints

- No new dependencies and no build step. Everything runs in the browser and in `node --test`.
- Hints and goals never contain C code.
- Every reference solution passes its mandatory tests, compiles cleanly, passes the partial Norm and the subject rules, and does not leak. Every starter fails at least one test.
- The CSP stays as it is; no outgoing connections.

## Review Focus

1. **Saved code from before this change** must not crash the app:
   - `code:pf_putchar` and the other removed ids are ignored;
   - libft code without `#include "libft.h"` shows the implicit-declaration blocker with its fix.
   - Test: `verifyProgress` skips unknown ids (Task 8).
2. **A broken student header** must not break the other exercises. They fall back to the reference header, and the card says which header is in use. Test: `filesFor` returns the reference text when the header status is not `pass` (Task 8).
3. **The same static helper name in two linked files** must not be a redefinition error, because static functions are private to their file. Test in Task 1: two units each define `static int helper(void)` and the program runs.
4. **Real-world Makefiles must parse:**
   - comments, `\` continuations, `:=`, `+=` and `?=`;
   - `$@ $< $^`;
   - `$(SRCS:.c=.o)`;
   - recipes indented with spaces, which are a `missing separator` error, as in make.
   - Tests are in Task 2.
5. **`-D BUFFER_SIZE=n` must win over the header's `# ifndef BUFFER_SIZE` default** when the header is included. Test in Task 1.

---

### Task 1: `#include "x.h"`, linking whole files, private statics

**Files:**
- Modify: `src/lexer.js` (rawTokens/directive/tokenize)
- Modify: `src/parser.js` (`parse` options)
- Modify: `src/program.js` (`assemble`, `compile`)
- Test: `test/interp.test.js`

**Interfaces:**
- Produces:
  - `tokenize(src, defines = {}, files = undefined)`;
  - `parse(src, { prelude, defines, files })`.
- `files` is `{ [name]: text }`:
  - a quoted include is replaced by that file's tokens, sharing macros and `#if` state;
  - tokens get the `#include` line number and `inc: name`;
  - nesting goes at most 8 deep;
  - `<...>` includes are always ignored;
  - a quoted include with `files` defined but missing that name throws `CSyntaxError("x.h: file not found")`;
  - with `files` undefined, quoted includes are ignored, as before.
- Produces: `assemble({ code, harness, library, files })` returns the old shape plus `files`.
  - `library(name)` returns `{ code, from, unit }`, and a unit is linked once.
  - After a unit is linked, every catalog function it defines counts as present.
  - The t_list prelude is skipped when the code or the harness includes `"libft.h"`.
- Produces: `compile(a)` passes `a.files` to `parse`. Static functions with the same name in different units are renamed internally to `name@unit` in the non-main units, so each unit calls its own.

- [ ] **Step 1: Write the failing tests** in `test/interp.test.js`:
  - `include splices a header`: `parse('#include "a.h"\nint main(void){return (X);}', { files: { "a.h": "#define X 7\nint f(void);" } })`. The program runs and returns 7, and a `proto` item named `f` exists.
  - `include guard stops a second copy`: including a guarded header twice gives one typedef and no error.
  - `missing quoted header`: `parse('#include "nope.h"', { files: {} })` throws a message containing `nope.h: file not found`.
  - `-D beats the header default`: a header with `# ifndef BUFFER_SIZE\n#  define BUFFER_SIZE 42\n# endif` and `defines: { BUFFER_SIZE: "3" }` gives `BUFFER_SIZE == 3`.
  - `linked units keep their own static helpers`: through `assemble`/`compile`/`run`, a main file and a library unit each define `static int helper(void)` (returning 1 and 2). `main` returns the main file's helper plus a library function that returns its own helper, which is 3.
  - `a unit is linked once`: a library that maps two names to the same unit gives one copy of its code in `src`.
- [ ] **Step 2:** Run `npm test` and expect the new tests to fail.
- [ ] **Step 3:** Implement the interfaces above.
  - Rename statics in `compile` after parsing: for each `func` item with `isStatic` whose `file` is `lib`, prefix the calls inside that unit. Use unit line ranges recorded by `assemble` as `units: [{ start, end }]`.
- [ ] **Step 4:** Run `npm test` and expect it all to pass (66 old tests plus the new ones).
- [ ] **Step 5:** Commit: `Interpreter: #include of project headers, whole-file linking, private statics`.

### Task 2: Makefile simulator

**Files:**
- Create: `src/make.js`
- Test: `test/make.test.js`

**Interfaces:**
- Produces: `parseMakefile(text)` returns `{ vars, rules, phony, errors }`.
  - `vars`: `{ NAME: "libft.a", ... }`, unexpanded; `=`, `:=`, `+=` and `?=` are handled.
  - `rules`: `[{ targets: string[], prereqs: string[], recipe: string[], line }]`; a pattern rule has a target containing `%`.
  - `phony`: `Set<string>`.
  - `errors`: `[{ line, msg }]`, for example `"missing separator (recipes start with a tab)"`.
- Produces: `expandVars(str, vars, auto = {})`. It handles `$(X)`, `${X}`, `$(X:.c=.o)`, `$@`, `$<`, `$^` and `$$`, and expands recursively with a depth limit of 20.
- Produces: `simulate(mf, goal, files)` returns `{ commands: string[], made: Set<string>, errors: string[] }`.
  - `files` is a `Map<name, time>` of existing files (the sources at time 1), and the clock starts at 2.
  - A target is rebuilt when it is missing, phony, or older than a prerequisite.
  - Recipes that start with `rm` delete the files they name from `files`. Any other recipe creates its target.

- [ ] **Step 1: Write the failing tests** in `test/make.test.js`, using the author's libft Makefile text as a fixture:
  - `make` runs one `cc -Wall -Wextra -Werror -c ft_isalpha.c -o ft_isalpha.o` per source, then `ar rcs libft.a <43 objects>`.
  - A second `make` returns `commands: []` (no relink).
  - `make clean` removes every `.o`; `make fclean` also removes `libft.a`.
  - `$(SRCS:.c=.o)` expands correctly.
  - A recipe indented with 4 spaces gives an error with `missing separator`.
  - `\` continuations, `#` comments and `+=` are handled.
- [ ] **Step 2:** Run `node --test test/make.test.js`; expect FAIL.
- [ ] **Step 3:** Implement `src/make.js`.
- [ ] **Step 4:** Run it again; expect PASS.
- [ ] **Step 5:** Commit: `Makefile simulator for the project checks`.

### Task 3: Header and Makefile checks

**Files:**
- Create: `src/projectfiles.js`
- Test: `test/projectfiles.test.js`

**Interfaces:**
- Consumes: `parse` (Task 1); `parseMakefile` and `simulate` (Task 2); `expectedType` and `sameType` from `checks.js`/`types.js`; and `CATALOG`.
- Produces: `headerTests(id)` returns `[{ name, run(text) → { ok, msgs: string[] } }]`. The checks:
  1. **Include guard:** the whole file is wrapped in `#ifndef X_H` / `# define X_H` / `#endif`, where X_H is the file name in capitals with `.` replaced by `_`.
  2. **Directive indentation:** every directive inside the guard is indented by depth, as in `# include` and `#  define`.
  3. **Prototypes:** every prototype of the pack's functions is present and matches the subject; the messages list missing names and differences.
  4. **No function bodies.**
  5. **Types:**
     - `libft.h`: `t_list` with `content` and `next`;
     - `get_next_line.h`: `t_gnl` with `buffer`, `line`, `start`, `end`, `length` and `capacity`;
     - `get_next_line_bonus.h`: those fields plus `fd` and `next`.
  6. **Tabs:** lines of at most 80 columns, with a tab between the return type and the name.
- Produces: `makeTests(id)` returns the same shape. The checks:
  1. the rules `$(NAME)`, `all`, `clean`, `fclean` and `re` exist;
  2. `cc` with `-Wall -Wextra -Werror`;
  3. every mandatory source is built;
  4. `ar` builds the library (`NAME` = `libft.a` or `libftprintf.a`);
  5. no wildcards;
  6. no relink;
  7. clean and fclean remove the right files;
  8. `.PHONY` names all, clean, fclean and re;
  9. (bonus, optional) the list functions are built by `make` or by `make bonus`.
- Produces: `makeDryRun(text, sources)` returns the `$ make` transcript as a string, for the Output pane.

- [ ] **Step 1: Write the failing tests:**
  - the author's three headers and two Makefiles pass every mandatory check;
  - a header missing `ft_strlen` fails check 3 with a message naming `ft_strlen`;
  - a guard named `LIBFT` fails check 1;
  - a Makefile with `SRCS = $(wildcard *.c)` fails check 5;
  - a Makefile whose `$(NAME)` rule has no prerequisites fails check 6.
- [ ] **Step 2:** Run the tests; expect FAIL.
- [ ] **Step 3:** Implement the checks.
- [ ] **Step 4:** Run the tests; expect PASS.
- [ ] **Step 5:** Commit: `Checks for project headers and Makefiles`.

### Task 4: File-based exercise model

**Files:**
- Create: `src/project.js`
- Modify: `src/exercises.js`, `src/packs.js`, `src/libft.js`, `src/blocks.js`
- Test: `test/exercises.test.js`

**Interfaces:**
- Produces (`src/project.js`):
  - `fnsOf(id)`: from `EX[id].fns`, defaulting to `[id]` for `c` files and `[]` otherwise;
  - `fileOf(id)`, `kindOf(id)` and `packOf(id)`;
  - `exOfFn(fnName)`: the first exercise in `ALL` whose `fnsOf` includes the name;
  - `headersOf(pack)`: the header ids in the pack;
  - `testsOf(id)`: `TESTS[id]` for `c` files, otherwise `headerTests`/`makeTests`;
  - `refFiles(pack, { bonus })`: `{ "libft.h": text, ... }`, built from the reference headers, with the bonus alias applied.
- Produces:
  - `expand(solution, { comment })`: with `comment: "#"`, placeholders become `# ▢ n: purpose`;
  - `PLACEHOLDER_RE` matches both forms.
- Changes:
  - `CATALOG` loses `pf_*`, `gnl_strlen`, `gnl_strchr`, `gnl_strjoin`, `gnl_get_line` and `gnl_rest`.
  - It gains `ft_print_char`, `ft_print_string`, `ft_print_number`, `ft_print_unsigned`, `ft_print_hex` and `ft_print_pointer` (part `pf`), and `gnl_clear`, `gnl_fill`, `gnl_grow`, `gnl_append` and `gnl_result` (part `gnl`), with the prototypes from the author's headers.
  - Allowed functions:
    - `ft_print_char`: `write`;
    - `gnl_fill`: `read`, `malloc`, `free`;
    - `gnl_grow`: `malloc`, `free`;
    - `gnl_clear` and `gnl_result`: `free`;
    - the others: none.
  - Each catalog entry gains `ex: <exercise id>`.
- Changes: `test/exercises.test.js` loops over `ALL` by `kindOf`:
  - `c` files: every function in `fnsOf` passes the prototype and forbidden checks; the reference passes the mandatory tests with `files: refFiles(pack)`.
  - `header`/`make`: the reference passes every mandatory check and the starter fails at least one.
  - The counts become libft 45, ft_printf 6 and get_next_line 5.

- [ ] **Step 1:** Update `test/exercises.test.js` to the new counts and per-kind assertions; expect FAIL.
- [ ] **Step 2:** Implement `project.js`, the catalog changes and the placeholder style. Add the new exercises with their goals, hints and solutions from Tasks 5–7 (this task can land together with Task 6 so the tests have content).
- [ ] **Step 3:** Run `npm test`; expect PASS.
- [ ] **Step 4:** Commit with the content tasks.

### Task 5: libft content from the author's files

**Files:**
- Modify: `src/exercises.js`, `src/libft.js` (tests only if a reference needs a new test)

- [ ] **Step 1:** For each of the 35 functions whose upload differs from the current reference, write the solution in the block format (purpose, pseudo-step, `{{blanks}}`). Use the upload's code, keeping each existing purpose or pseudo-step where the logic is the same. The 8 identical functions keep their current blocks. Every starter starts with `#include "libft.h"`.
- [ ] **Step 2:** Add `libft.h` and `libft:Makefile` exercises:
  - `libft.h` blocks: includes, t_list, Part 1 prototypes, Part 2 prototypes, bonus prototypes;
  - Makefile blocks: tools and flags, sources and objects, the library rule, the object rule, the cleaning rules;
  - two hints each, with no code.
- [ ] **Step 3:** Run `npm test`; every libft test passes.
- [ ] **Step 4:** Commit: `libft exercises follow the author's passed project, with libft.h and Makefile`.

### Task 6: ft_printf content

**Files:**
- Modify: `src/packs.js` (CATALOG_MORE, ORDERS, TESTS_MORE, EX_MORE)

- [ ] **Step 1: Tests** (with `T`/`P` as today):
  - `ft_print_chars`: char `'A'` and `'\n'`; string, `NULL` and `""`.
  - `ft_print_numbers`: `0`, `42`, `-42`, `INT_MIN` and `INT_MAX`; unsigned `0` and `4294967295U`.
  - `ft_print_hex`: `(255,'x')` like `%x`, `(3054,'X')` like `%X`, and `(0,'x')`; a pointer `&x` like `%p`, and `NULL`.
  - `ft_printf`: the 6 current tests.
- [ ] **Step 2:** Solutions from the uploads, in block format; `ft_printf.h` and `ft_printf:Makefile` as in Task 5.
- [ ] **Step 3:** Run `npm test`; expect PASS.
- [ ] **Step 4:** Commit: `ft_printf follows the author's files`.

### Task 7: get_next_line content

**Files:**
- Modify: `src/packs.js`

- [ ] **Step 1: Tests:**
  - `get_next_line_utils` (the harness starts with `#include "get_next_line.h"`):
    - `gnl_grow` keeps the bytes and makes room;
    - `gnl_append` stops after `\n` and returns 1, otherwise returns 0;
    - `gnl_fill` reads `BUFFER_SIZE` bytes, then returns 0 at the end of the file and frees the buffer;
    - `gnl_result` hands over the line and resets the state;
    - `gnl_clear` frees everything and returns `NULL` (no leak).
  - `get_next_line`: the current mandatory file tests.
  - `get_next_line_bonus`: one file at BUFFER_SIZE=42, and three fds read in turns.
- [ ] **Step 2:** Solutions from the uploads; `get_next_line.h` and `get_next_line_bonus.h` exercises. `EX.get_next_line_bonus.headerAlias = { "get_next_line.h": "get_next_line_bonus.h" }`.
- [ ] **Step 3:** Run `npm test`; expect PASS.
- [ ] **Step 4:** Commit: `get_next_line follows the author's files, bonus as its own exercise`.

### Task 8: App wiring

**Files:**
- Modify: `src/app.js`, `src/checks.js` (implicit-declaration rule), `src/worker.js` (pass `files`), `index.html` (if a header label is needed)

**Interfaces:**
- Consumes everything from Tasks 1–4.
- Produces, in `app.js`:
  - `filesFor(id)`: each header of the pack is the student's saved text if its status is `pass`, otherwise the reference; the bonus alias is applied.
  - `library(name)`: goes through `exOfFn` and returns the whole file, with `unit: id`.
  - Static kinds run synchronously: `S.testRes[id] = testsOf(id).map((t) => t.run(code))`.
  - For a Makefile, the Output shows `makeDryRun`.
  - For a header, Memory shows "what this header declares" (its prototypes and types), and Flow says files without functions have no flow.
  - The card lists every prototype of `fnsOf(id)`, and its title is `fileOf(id)`.
  - `blockersFor` checks every function in `fnsOf(id)`.
- Changes:
  - `fileCheck` drops the catalog exemption and uses the new message (see Decisions).
  - `verifyProgress` ignores ids that are no longer in `ALL`.

- [ ] **Step 1:** Add the failing test in `test/exercises.test.js`: a libft file with no include that calls `ft_strlen` gets the implicit-declaration issue; the same file with `#include "libft.h"` and `files` gets none.
- [ ] **Step 2:** Implement the changes in `checks.js` and `app.js`.
- [ ] **Step 3:** Run `npm test`. Then check in the browser:
  - open `libft.h`, `libft:Makefile`, `ft_print_hex` and `get_next_line_bonus`;
  - the tests run and the card is right;
  - there are no console errors.
- [ ] **Step 4:** Commit: `App: project files, headers and Makefiles in the exercise flow`.

### Task 9: Animations

**Files:**
- Modify: `src/app.js` (`renderMemory`, `measure`, `animateMemory`, `drawArrows`, `morphArrows` replaced by `trackArrows`, the ResizeObserver), `css/app.css`

**Interfaces:**
- Produces:
  - `data-key` on variable rows: `v<frameId>/<name>`, and `v0/<owner>.<name>` for statics;
  - `measure()` also keeps the detached nodes, with their parent key and previous-sibling key;
  - `trackArrows(ms)` and `updateArrows(progress)`.

- [ ] **Step 1:** CSS:
  - `.frames { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start }`;
  - one column when `#mem` is narrower than 460px (a class toggled in `renderMemory`);
  - `.leaving { overflow: hidden; pointer-events: none }`.
- [ ] **Step 2:** Collapse leaving elements in place. Remove the `.ghost-frame` path.
- [ ] **Step 3:** Track arrows from live positions. The ResizeObserver calls `updateArrows()` and leaves a running transition alone. `flyCopies` runs before the FLIP animations start.
- [ ] **Step 4:** Check in the browser with the free-code program from the investigation (two swaps, then a list built, reversed and freed). Pause all animations 90–150 ms after Next at steps 13, 50 and 62:
  - no frame changes width;
  - the arrows touch their boxes;
  - the freed block collapses;
  - the legend never overlaps a block.
- [ ] **Step 5:** Commit: `Memory animations: deletions collapse in place, arrows stay attached`.

### Task 10: Minimal flowchart

**Files:**
- Modify: `src/app.js` (`renderFlow`), `css/app.css` (flow section)

- [ ] **Step 1:** Implement the Decisions/Flow design. Nothing in the SVG may overlap. For each pair of row rectangles, label boxes and the count column, check in the browser that no bounding boxes intersect, for `ft_split`, `get_next_line` and `ft_printf` while stepping.
- [ ] **Step 2:** Commit: `Flowchart: a calm outline with only the edge just taken`.

### Task 11: Docs, README, verification, push

- [ ] Update the exercise counts and names in `README.md`, `docs.html` and `index.html` (55 becomes 56: 45 + 6 + 5). Mention that headers and Makefiles are checked.
- [ ] Run `npm test` and expect all tests to pass. Take screenshots in light and dark of one header, one Makefile, a freed block, and the flow.
- [ ] Push to `main`, then check that CI is green and the live site works.

// The project model: every exercise is one file of a 42 project. A C file
// defines one or more catalog functions; a header or a Makefile is checked
// without running. Exercise ids stay the function names for libft, so saved
// progress keeps working.

import { EX, ALL, PACKS } from "./exercises.js";
import { CATALOG, TESTS } from "./libft.js";
import { expand } from "./blocks.js";
import { headerTests, makeTests } from "./projectfiles.js";
import { PS_MAIN } from "./pushswap-pack.js";
import { assemble } from "./program.js";

export const kindOf = (id) => (EX[id] && EX[id].kind) || "c";
export const fileOf = (id) => (EX[id] && EX[id].file) || id + ".c";
export const fnsOf = (id) => (kindOf(id) !== "c" ? [] : EX[id].fns || [id]);
export const partOf = (id) => (EX[id] && EX[id].part) || (CATALOG[id] && CATALOG[id].part);
export const exOfFn = (fn) => (CATALOG[fn] && CATALOG[fn].ex) || null;
// a function's prototype and allowed calls; push_swap's main is not in the catalog
export const specOf = (fn) => CATALOG[fn] || (fn === "main" ? PS_MAIN : null);

const packIndex = new Map(Object.entries(PACKS).flatMap(([p, v]) => v.order.map((id) => [id, p])));
export const packOf = (id) => packIndex.get(id) || (CATALOG[id] && CATALOG[id].pack) || "libft";

const refCache = new Map();
export function refOf(id) {
  if (!refCache.has(id)) refCache.set(id, expand(EX[id].solution, { comment: EX[id].comment || "/*" }));
  return refCache.get(id);
}

const testCache = new Map();
export function testsOf(id) {
  if (!testCache.has(id)) {
    const k = kindOf(id);
    testCache.set(id, k === "header" ? headerTests(id) : k === "make" ? makeTests(id) : TESTS[id] || []);
  }
  return testCache.get(id);
}

// how to run one test: our driver main with your code, or, for a program test,
// your own main with its arguments (no driver)
export function jobFor(test, code, library, files) {
  if (test.argv) return { ...assemble({ code, library, files }), argv: test.argv, maxSteps: test.maxSteps || 3000000 };
  const a = assemble({ code, harness: test, library, files });
  return test.maxSteps ? { ...a, maxSteps: test.maxSteps } : a;
}

// A test with a judge is decided here, on the page, from what the run printed.
// A crash, an endless loop, a leak or a failed check is never OK, whatever was
// printed before it; a file that did not compile is left as it is.
export function finishResult(test, r) {
  if (!test.judge || !r || r.out === undefined) return r;
  const { ok: _ok, msgs: _msgs, ...extra } = test.judge(r), v = { ok: _ok, msgs: _msgs };
  const broken = [
    ...(r.error ? [r.error] : []),
    ...(r.leaked ? r.msgs.filter((m) => /^Leaked/.test(m)) : []),
    ...(r.checks || []).filter((c) => !c.ok).map((c) => c.msg),
  ];
  const ok = v.ok && !broken.length;
  const msgs = ok ? [] : [...broken, ...v.msgs];
  return { ...r, ...extra, ok, msgs, failed: msgs, checks: undefined };
}

// The whole push_swap program, as the simulator runs it: each file is the
// student's when own(id) gives it (once it passes), otherwise the built-in one.
export function pushSwapProgram(own) {
  const parts = PACKS.push_swap.order.map((id) => {
    const code = own(id);
    return { id, file: fileOf(id), yours: code != null, code: code != null ? code : refOf(id).full };
  });
  const byId = new Map(parts.map((p) => [p.id, p]));
  const library = (fn) => {
    const p = byId.get(exOfFn(fn));
    return p && p.file !== "main.c" ? { code: p.code, from: p.yours ? "yours" : "built-in", unit: p.id } : null;
  };
  const files = filesFor("ps:main", (h) => (byId.has(h) ? byId.get(h).code : refOf(h).full));
  return { parts, job: assemble({ code: byId.get("ps:main").code, library, files }) };
}

export const HEADERS = ALL.filter((id) => kindOf(id) === "header");

// the project headers by file name, for #include "x.h". text(id) gives each
// header's text (the student's once it passes, else the reference); an
// exercise can alias one name to another, as get_next_line_utils_bonus.c does
export function filesFor(id, text = (h) => refOf(h).full) {
  const files = {};
  for (const h of HEADERS) files[fileOf(h)] = text(h);
  const alias = id && EX[id] && EX[id].headerAlias;
  if (alias) for (const [from, to] of Object.entries(alias)) files[from] = files[to];
  return files;
}

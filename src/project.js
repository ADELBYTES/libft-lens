// The project model: every exercise is one file of a 42 project. A C file
// defines one or more catalog functions; a header or a Makefile is checked
// without running. Exercise ids stay the function names for libft, so saved
// progress keeps working.

import { EX, ALL, PACKS } from "./exercises.js";
import { CATALOG, TESTS } from "./libft.js";
import { expand } from "./blocks.js";
import { headerTests, makeTests } from "./projectfiles.js";

export const kindOf = (id) => (EX[id] && EX[id].kind) || "c";
export const fileOf = (id) => (EX[id] && EX[id].file) || id + ".c";
export const fnsOf = (id) => (kindOf(id) !== "c" ? [] : EX[id].fns || [id]);
export const partOf = (id) => (EX[id] && EX[id].part) || (CATALOG[id] && CATALOG[id].part);
export const exOfFn = (fn) => (CATALOG[fn] && CATALOG[fn].ex) || null;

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

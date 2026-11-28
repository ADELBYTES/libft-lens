// Turns the student's file into a runnable program: links any libft
// functions it calls but does not define, appends a test driver, and tags
// every node with the part it came from ("main", "lib" or "test").

import { parse } from "./parser.js";
import { CATALOG, LIST_PRELUDE } from "./libft.js";

// any catalog function (ft_*, pf_*, gnl_*, get_next_line) that is called, or defined at the start of a line
const callsOf = (src) => new Set([...src.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)].map((m) => m[1]).filter((n) => CATALOG[n]));
const definedIn = (src) => new Set([...src.matchAll(/^[A-Za-z_][\w \t*]*?\b([A-Za-z_]\w*)\s*\([^;]*$/gm)].map((m) => m[1]).filter((n) => CATALOG[n]));

// library(name) returns { code, from, unit } for a catalog function: the file
// that defines it, the student's own passing version when there is one,
// otherwise the reference. A file is linked once, however many of its
// functions are called. `files` holds the project headers for #include.
export function assemble({ code, harness = null, library = null, files = undefined }) {
  const deps = [];
  if (library) {
    const have = definedIn(code);
    const queue = [...callsOf(code + "\n" + (harness ? harness.code : ""))];
    const seen = new Set(), units = new Set();
    while (queue.length) {
      const n = queue.shift();
      if (have.has(n) || seen.has(n)) continue;
      seen.add(n);
      const dep = library(n);
      if (!dep) continue;
      const unit = dep.unit || n;
      if (units.has(unit)) continue;
      units.add(unit);
      deps.push({ name: n, ...dep, unit });
      for (const m of definedIn(dep.code)) have.add(m);
      for (const m of callsOf(dep.code)) queue.push(m);
    }
  }
  const mainLines = code.split("\n").length;
  // each linked file's line range, so its static functions stay private to it
  const units = [];
  let at = mainLines;
  const parts = deps.map((d) => {
    const text = d.code.trim();
    units.push({ unit: d.unit, start: at + 1, end: at + text.split("\n").length });
    at += text.split("\n").length + 1;
    return text;
  });
  const libCode = parts.join("\n\n");
  const libLines = libCode.split("\n").length;
  const src = code + "\n" + libCode + "\n" + (harness ? harness.code : "");
  // an included project header that defines s_list makes the built-in t_list unnecessary
  const withHeader = !!files && [...src.matchAll(/#\s*include\s*"([^"]+)"/g)].some((m) => /typedef\s+struct\s+s_list\b/.test(files[m[1]] || ""));
  const needsList = /\bt_list\b/.test(src) && !/typedef\s+struct\s+s_list/.test(code) && !withHeader;
  return {
    src, prelude: needsList ? LIST_PRELUDE : "", defines: (harness && harness.defines) || {}, files,
    mainEnd: mainLines, libEnd: mainLines + libLines, hasHarness: !!harness, units,
    deps: deps.map((d) => ({ name: d.name, from: d.from, unit: d.unit })),
  };
}

function tagFiles(node, a, seen = new Set()) {
  if (!node || typeof node !== "object" || seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) { node.forEach((n) => tagFiles(n, a, seen)); return; }
  if (node.k && typeof node.line === "number") node.file = node.line <= a.mainEnd ? "main" : node.line <= a.libEnd ? "lib" : "test";
  for (const key in node) if (key !== "type" && key !== "t" && key !== "params") tagFiles(node[key], a, seen);
}

export function labelsOf(program) {
  const m = new Map();
  (function walk(n, seen = new Set()) {
    if (!n || typeof n !== "object" || seen.has(n)) return;
    seen.add(n);
    if (Array.isArray(n)) return n.forEach((x) => walk(x, seen));
    if (n.k === "for") { if (n.condId) m.set(n.condId, `for (${n.condLabel})`); if (n.incrId) m.set(n.incrId, n.incrLabel); }
    else if (n.id && n.label) m.set(n.id, n.label);
    if (n.k === "func") { m.set(n.startId, `${n.name}()`); m.set(n.exitId, `end of ${n.name}()`); }
    for (const key in n) if (key !== "type" && key !== "t") walk(n[key], seen);
  })(program.items);
  return m;
}

// Parses an assembled program. With a test driver, its main replaces any
// main in the student's file; mains of linked functions are always dropped.
export function compile(a) {
  const program = parse(a.src, { prelude: a.prelude, defines: a.defines, files: a.files });
  tagFiles(program.items, a);
  program.items = program.items.filter((it) => !(it.k === "func" && it.name === "main" && (it.file === "lib" || (a.hasHarness && it.file === "main"))));
  privateStatics(program, a.units || []);
  return program;
}

// static functions are private to their file: when a linked file has a static
// helper whose name is also used elsewhere, rename it inside that file only
function privateStatics(program, units) {
  const unitOf = (line) => units.find((u) => line >= u.start && line <= u.end);
  const count = new Map();
  for (const it of program.items) if (it.k === "func") count.set(it.name, (count.get(it.name) || 0) + 1);
  for (const u of units) {
    const mine = program.items.filter((it) => (it.k === "func" || it.k === "proto") && unitOf(it.line) === u);
    for (const f of mine.filter((it) => it.k === "func" && it.isStatic && count.get(it.name) > 1)) {
      const from = f.name, to = `${from}@${u.unit}`;
      for (const it of mine) {
        if (it.name === from) it.name = to;
        if (it.k === "func") renameIds(it.body, from, to);
      }
    }
  }
}

function renameIds(node, from, to, seen = new Set()) {
  if (!node || typeof node !== "object" || seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) { node.forEach((n) => renameIds(n, from, to, seen)); return; }
  if (node.k === "id" && node.name === from) node.name = to;
  for (const key in node) if (key !== "type" && key !== "t") renameIds(node[key], from, to, seen);
}

// line number inside the test driver, for display
export const testLine = (a, line) => line - a.libEnd;

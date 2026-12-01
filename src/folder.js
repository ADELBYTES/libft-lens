// A student's own push_swap folder, whatever its files are called. The program
// is built the way a linker builds it: the file with main, then every file that
// defines a name a linked file uses. It is read as one source, with each file's
// static functions kept private, and messages point back at the student's own
// file and line. Nothing here changes what is saved for the exercises.

import { parse, CSyntaxError } from "./parser.js";
import { FOLDER } from "./lexer.js";
import { compile } from "./program.js";
import { normCheck, fileCheck, callsIn, isLocalFnPtr } from "./checks.js";
import { BUILTIN_NAMES } from "./interp.js";
import { makeTestsFor } from "./projectfiles.js";

// what the push_swap subject allows besides the student's own functions
export const ALLOWED = ["read", "write", "malloc", "free", "exit"];

const KEYWORDS = new Set(["if", "while", "for", "return", "sizeof", "switch", "do", "else", "case", "default", "break", "continue", "goto",
  "typedef", "struct", "union", "enum", "static", "const", "unsigned", "signed", "int", "char", "long", "short", "void", "float", "double",
  "extern", "volatile", "register", "inline", "restrict", "auto"]);
const depth = (p) => p.split("/").length;
const dirOf = (p) => p.slice(0, p.lastIndexOf("/") + 1);
// a bonus checker or a test program has a main of its own
const aside = (p) => /bonus|checker|tests?\b|tester/i.test(p);

// a file's function definitions (name → static?) and every name it uses, from its tokens
function scan(text) {
  const src = text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ").replace(/^[ \t]*#.*$/gm, " ")
    .replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, " 0 ");
  const toks = src.match(/[A-Za-z_]\w*|->|\S/g) || [];
  const defs = new Map(), uses = new Set();
  let level = 0, start = 0;
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t === "{") {
      if (level === 0 && toks[k - 1] === ")") {
        let p = k - 1;
        for (let d = 0; p >= 0; p--) { if (toks[p] === ")") d++; else if (toks[p] === "(" && --d === 0) break; }
        const name = toks[p - 1];
        if (name && /^[A-Za-z_]\w*$/.test(name) && !KEYWORDS.has(name)) defs.set(name, toks.slice(start, p).includes("static"));
      }
      level++;
    } else if (t === "}") { if (--level === 0) start = k + 1; }
    else if (t === ";" && level === 0) start = k + 1;
    else if (/^[A-Za-z_]/.test(t) && !KEYWORDS.has(t) && toks[k - 1] !== "." && toks[k - 1] !== "->") uses.add(t);
  }
  return { defs, uses };
}

// files: [{ path, name, text }] → { main, linked, left, missing, headers, job, root, makefile } or { error }
export function linkFolder(files) {
  const paths = files.map((f) => f.path);
  let root = paths.length ? dirOf(paths[0]) : "";
  while (root && !paths.every((p) => p.startsWith(root))) root = dirOf(root.slice(0, -1));
  const rel = (p) => p.slice(root.length);
  const cs = files.filter((f) => /\.c$/.test(f.name)).map((f) => ({ path: f.path, rel: rel(f.path), text: f.text, ...scan(f.text) }));
  // headers by file name, the shallowest copy first; read once each (see lexer.js)
  const headers = { [FOLDER]: "1" };
  for (const f of files.filter((x) => /\.h$/.test(x.name)).sort((a, b) => depth(a.path) - depth(b.path))) if (!(f.name in headers)) headers[f.name] = f.text;
  const mains = cs.filter((f) => f.defs.get("main") === false);
  if (!mains.length) return { error: "No .c file in this folder defines main.", root, linked: [], left: cs, missing: [], headers };
  const rank = (list, near = "") => [...list].sort((a, b) => aside(a.path) - aside(b.path) || b.path.startsWith(near) - a.path.startsWith(near) || depth(a.path) - depth(b.path) || a.path.localeCompare(b.path));
  const main = rank(mains)[0];
  // like a linker: a file comes in when it defines a name something already in uses
  const linked = [main], have = new Set();
  const take = (f) => { for (const [n, isStatic] of f.defs) if (!isStatic) have.add(n); };
  take(main);
  const queue = [...main.uses].map((n) => [n, main]);
  while (queue.length) {
    const [n, from] = queue.shift();
    if (have.has(n) || from.defs.has(n)) continue;
    const found = cs.filter((f) => f.defs.get(n) === false && !linked.includes(f));
    if (!found.length) continue;
    const f = rank(found, dirOf(main.path))[0];
    linked.push(f);
    take(f);
    for (const u of f.uses) queue.push([u, f]);
  }
  // one source, each file a unit so its statics stay its own
  const units = [];
  let src = "", line = 0;
  for (const f of linked) {
    const text = f.text.replace(/\s*$/, "\n");
    const n = text.split("\n").length - 1;
    units.push({ unit: f.rel, start: line + 1, end: line + n });
    src += text;
    line += n;
  }
  const job = { src, prelude: "", defines: {}, files: headers, mainEnd: line, libEnd: line, hasHarness: false, units, deps: [] };
  const makefiles = files.filter((f) => f.name === "Makefile").sort((a, b) => depth(a.path) - depth(b.path));
  const makefile = makefiles.find((m) => main.path.startsWith(dirOf(m.path))) || null;
  const link = { main, linked, left: cs.filter((f) => !linked.includes(f)), headers, job, root, makefile, files, missing: [] };
  link.missing = missingCalls(link);
  return link;
}

// "line N" in the joined source → the student's file and line
export function where(link, n) {
  const u = link.job.units.find((x) => n >= x.start && n <= x.end);
  return u ? { file: u.unit, line: n - u.start + 1 } : { file: "", line: n };
}
export function relocate(link, msg) {
  return String(msg).replace(/\bline (\d+)/g, (_, n) => { const w = where(link, +n); return w.file ? `line ${w.line} of ${w.file}` : `line ${n}`; });
}

// calls that no linked file defines and the interpreter does not provide: cc would not link
function missingCalls(link) {
  let program;
  try { program = compile(link.job); } catch { return []; }
  const defined = new Set(program.items.filter((it) => it.k === "func").map((it) => it.name.replace(/@.*$/, "")));
  const out = [];
  for (const fn of program.items.filter((it) => it.k === "func")) {
    for (const c of callsIn(fn)) {
      const name = c.name.replace(/@.*$/, ""); // a static kept private to its file
      if (defined.has(name) || BUILTIN_NAMES.includes(name) || isLocalFnPtr(fn, c.name) || out.some((m) => m.name === name)) continue;
      const w = where(link, c.line);
      out.push({ name, where: w.file, line: w.line });
    }
  }
  return out;
}

// a program test, run on the student's program; their code may take more steps than ours,
// while a short input that loops forever still stops within seconds
export const folderJob = (link, t) => ({ ...link.job, argv: t.argv, maxSteps: t.maxSteps ? Math.min(40000000, t.maxSteps * 4) : 6000000 });

// What cc, the subject, the Norm and an evaluator's make would say, file by file.
// → { compile: message or null, make: [{ name, ok, msgs }], files: [{ path, cc, rules, norm }] }
export function folderChecks(link) {
  let compileError = null;
  try { compile(link.job); } catch (e) {
    if (!(e instanceof CSyntaxError)) throw e;
    const w = where(link, e.line);
    compileError = `${w.file}, line ${w.line}: ${e.message}`;
  }
  const ours = new Set(link.linked.flatMap((f) => [...f.defs.keys()]));
  const allowed = new Set([...ALLOWED, ...ours]);
  const files = link.linked.map((f) => {
    const res = { path: f.rel, cc: [], rules: [], norm: [] };
    let program;
    try { program = parse(f.text, { files: link.headers }); } catch (e) {
      res.cc.push({ line: e.line, msg: e.message });
      return res;
    }
    res.norm = normCheck(program, f.text);
    for (const x of fileCheck(program, f.text, { pack: "push_swap" })) (x.kind === "subject" ? res.rules : res.cc).push(x);
    const declared = (name, line) => program.items.some((it) => (it.k === "proto" || it.k === "func") && it.name === name && it.line <= line);
    for (const fn of program.items.filter((it) => it.k === "func")) {
      for (const c of callsIn(fn)) {
        if (isLocalFnPtr(fn, c.name)) continue;
        if (!allowed.has(c.name)) res.rules.push({ line: c.line, msg: `${c.name}() is not allowed in push_swap: only ${ALLOWED.join(", ")} and your own functions.` });
        else if (ours.has(c.name) && !declared(c.name, c.line) && !res.cc.some((x) => x.line === c.line)) res.cc.push({ line: c.line, msg: `${c.name}() is used without a declaration in this file: cc refuses it (implicit declaration). Put its prototype in your header.` });
      }
    }
    return res;
  });
  return { compile: compileError, make: makeChecks(link), files };
}

// the Makefile checks of the exercises, with the student's own layout
function makeChecks(link) {
  if (!link.makefile) return [{ name: "has a Makefile", ok: false, msgs: ["No Makefile next to the program's sources."] }];
  const mdir = dirOf(link.makefile.path);
  const subs = link.files.filter((f) => f.name === "Makefile" && f !== link.makefile && f.path.startsWith(mdir)).map((f) => dirOf(f.path));
  const inside = (p) => p.startsWith(mdir) && !subs.some((d) => p.startsWith(d));
  const sources = link.linked.map((f) => f.path).filter(inside).map((p) => p.slice(mdir.length));
  const extra = link.files.map((f) => f.path).filter((p) => p.startsWith(mdir) && !/(^|\/)Makefile$/.test(p.slice(mdir.length))).map((p) => p.slice(mdir.length));
  const header = extra.find((p) => p.endsWith(".h")) || "push_swap.h";
  const spec = { name: "push_swap", header, sources: () => sources, program: true, extra };
  return makeTestsFor(spec).map((t) => { const r = t.run(link.makefile.text); return { name: t.name, ok: r.ok, msgs: r.msgs }; });
}

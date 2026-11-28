// Grades an Exam 02 file the way the exam does: it has to compile with
// cc -Wall -Wextra -Werror, call only the functions the subject allows, and
// print exactly what the reference prints, case by case. A program runs on
// command lines; a function runs inside our own main (the driver).

import { EXAM02, casesOf } from "./exam02.js";
import { assemble, compile } from "./program.js";
import { callsIn, fileCheck, isLocalFnPtr } from "./checks.js";

const MAX_LINES = 12;

// how a student would type the case in a terminal
export function showCase(name, c) {
  const q = (a) => (/^[\w.,:+\-/%=@]+$/.test(a) ? a : `"${a.replace(/(["\\$`])/g, "\\$1")}"`);
  return `$> ./${name}${c.argv.map((a) => " " + q(a)).join("")}${c.catE ? " | cat -e" : ""}`;
}

// output as cat -e shows it: $ at each line end, so spaces and newlines are visible
const catE = (s) => (s === "" ? "(nothing)" : s.replace(/\n/g, "$\n").replace(/\t/g, "^I"));
const clip = (s) => { const l = s.split("\n"); return l.length > MAX_LINES ? l.slice(0, MAX_LINES).join("\n") + `\n… ${l.length - MAX_LINES} more lines` : s; };

// The checks that need no run, then one student run and one reference run per case.
export function gradeJobs(name, code) {
  const e = EXAM02[name];
  if (!code.trim()) return { staticFail: `Your file ${expectedFile(name)} is empty.` };
  const files = e.headers;
  let program;
  try { program = compile(assemble({ code, files })); }
  catch (err) { return { staticFail: `Does not compile: line ${err.line}: ${err.message}` }; }
  const mine = program.items.filter((it) => it.k === "func" && it.file === "main");
  const own = new Set(mine.map((f) => f.name));
  if (e.kind === "program" && !own.has("main")) return { staticFail: `${name} is a program: it needs a main.` };
  if (e.kind === "function" && !own.has(name)) return { staticFail: `${name}() is missing from your file.` };
  for (const f of mine) for (const c of callsIn(f)) {
    if (own.has(c.name) || e.allowed.includes(c.name) || isLocalFnPtr(f, c.name)) continue;
    return { staticFail: `Line ${c.line}: ${c.name}() is not allowed here. Allowed functions: ${e.allowed.length ? e.allowed.join(", ") : "none"}.` };
  }
  const cc = fileCheck(program, code, { pack: null }).filter((x) => x.kind === "cc");
  if (cc.length) return { staticFail: `cc -Wall -Wextra -Werror refuses your file. Line ${cc[0].line}: ${cc[0].msg}` };
  const jobs = [], cases = e.kind === "program" ? casesOf(name) : [{ driver: true }];
  for (const c of cases) {
    if (c.driver) {
      const harness = { name: "main", code: e.driver };
      jobs.push(assemble({ code, harness, files }), assemble({ code: e.solution, harness, files }));
    } else {
      jobs.push({ ...assemble({ code, files }), argv: c.argv }, { ...assemble({ code: e.solution, files }), argv: c.argv });
    }
  }
  return { jobs, cases };
}

export const expectedFile = (name) => (EXAM02[name].files.includes("*") ? `${name}.c` : EXAM02[name].files.split(/[\s,]+/)[0]);

// results come in pairs: the student's run, then the reference's
export function gradeResult(name, g, results) {
  for (let k = 0; k < g.cases.length; k++) {
    const mine = results[2 * k], ref = results[2 * k + 1], c = g.cases[k];
    const head = c.driver ? `With our main (the test file):` : showCase(name, c);
    if (!mine || !ref) return { ok: false, msg: `${head}\nThe run did not finish.` };
    if (ref.error) continue; // the reference cannot judge this case
    if (mine.error) return { ok: false, case: c, msg: `${head}\nYour program stopped: ${mine.error}` };
    if (mine.cc && mine.cc.length) return { ok: false, case: c, msg: `${head}\ncc -Wall -Wextra -Werror would refuse this: ${mine.cc[0]}` };
    if (mine.out !== ref.out) return { ok: false, case: c, msg: `${head}\nExpected: ${clip(catE(ref.out))}\nYours:    ${clip(catE(mine.out))}` };
  }
  return { ok: true, msg: `PASSED: ${g.cases.length === 1 && g.cases[0].driver ? "every call printed what it should" : `${g.cases.length} command lines, same output as the reference`}.` };
}

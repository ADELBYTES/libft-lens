import { CSyntaxError } from "./parser.js";
import { run } from "./interp.js";
import { buildFlow } from "./flow.js";
import { checkFunction, normCheck, fileCheck, linkable } from "./checks.js";
import { CATALOG } from "./libft.js";
import { EX, PARTS, PACKS, ALL } from "./exercises.js";
import { insertBlock, PLACEHOLDER_RE } from "./blocks.js";
import { kindOf, fileOf, fnsOf, partOf, packOf, exOfFn, specOf, refOf, testsOf, filesFor, jobFor, finishResult, pushSwapProgram, HEADERS } from "./project.js";
import { makeDryRun } from "./projectfiles.js";
import { typeName } from "./types.js";
import { createExam } from "./exam.js";
import { createCoach } from "./coach.js";
import { createPushSwap } from "./pushswap.js";
import { planImport, wanted, MAX_FILE } from "./importer.js";
import { marks, fileVerdict } from "./tester.js";
import { shellWords } from "./exam02.js";
import { assemble, compile, labelsOf, testLine } from "./program.js";
import { folderJob, folderChecks, relocate } from "./folder.js";
import { grade } from "./pushswap-core.js";
import { summarize } from "./worker.js";
import { SAMPLES } from "./samples.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const store = {
  get(k, d) { try { const v = localStorage.getItem("lens:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("lens:" + k, JSON.stringify(v)); } catch { /* storage blocked */ } },
  del(k) { try { localStorage.removeItem("lens:" + k); } catch { /* storage blocked */ } },
};
const PTR = ["var(--accent)", "var(--ptr2)", "var(--ptr3)", "var(--ptr4)"];
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAX_CODE = 100000;
// statics renamed to stay private to their file show under their own name
const plainName = (s) => String(s).replace(/@[\w.:]+/g, "");
const firstC = (pack) => PACKS[pack].order.find((n) => kindOf(n) === "c");

const S = {
  mode: store.get("mode", "ex"),
  exId: ALL.includes(store.get("ex", "")) ? store.get("ex", "") : firstC("libft"),
  code: "",
  live: null,
  trace: null,
  pos: 0,
  timer: null,
  status: store.get("status", {}),
  assisted: store.get("assisted", {}),
  reveal: store.get("reveal", {}),
  hintLv: {},
  selTest: {},
  testRes: {},
  animOn: store.get("anim", true),
  tab: "mem",
  cursorLine: 1,
  prevArrows: {},
  restoreCode: null,
  seq: 0,
  resetArmed: false,
  examName: null,
  freeArgv: store.get("argv", ""),
};

const codeKey = () => (S.mode === "ex" ? "code:" + S.exId : S.mode === "exam" ? "exam:code:" + S.examName : "code:free");
const loadCode = () => store.get(codeKey(), S.mode === "ex" ? refOf(S.exId).starter : S.mode === "exam" ? "" : SAMPLES[0].code);

/* ---------------- linking and running ---------------- */

// a test passes the exercise only through its mandatory tests; bonus tests are extra
const mandatoryOk = (n, res) => testsOf(n).every((t, k) => t.bonus || (res[k] && res[k].ok));
const isStatic = () => S.mode === "ex" && kindOf(S.exId) !== "c";

// the project headers for #include: yours once it passes its checks, otherwise the built-in one
const headerText = (h) => { const own = store.get("code:" + h, null); return own != null && S.status[h] === "pass" ? own : refOf(h).full; };
const filesNow = () => filesFor(S.mode === "ex" ? S.exId : null, headerText);

// what still stops an exercise from counting as complete, even when its tests pass
function blockersFor(n, code, res, files = filesFor(n, headerText)) {
  if (kindOf(n) !== "c") return [];
  let program;
  try { program = compile(assemble({ code, files })); } catch { return ["the code does not compile"]; }
  const out = [];
  for (const name of fnsOf(n)) {
    const fn = program.items.find((f) => f.k === "func" && f.name === name && f.file === "main");
    if (!fn) { out.push(`${name} is missing from your code`); continue; }
    const chk = checkFunction(program, fn, { pack: packOf(n) });
    if (chk.protoOk === false) out.push(`the prototype of ${name} differs from the subject`);
    for (const f of new Set(chk.forbidden.map((x) => x.name))) out.push(`${name} calls ${f}(), which is not allowed here`);
  }
  const file = fileCheck(program, code, { pack: packOf(n) });
  const cc = file.filter((x) => x.kind === "cc").length + new Set((res || []).flatMap((r) => r.cc || [])).size;
  if (cc) out.push(`${cc} problem${cc > 1 ? "s" : ""} that cc -Wall -Wextra -Werror refuses`);
  const subj = file.filter((x) => x.kind === "subject").length;
  if (subj) out.push(`${subj} subject rule${subj > 1 ? "s" : ""} broken`);
  return out;
}

// the file that defines a function, linked whole: yours once it passes, otherwise the built-in one
function library(name) {
  const ex = exOfFn(name);
  if (!ex) return null;
  if (S.mode === "ex" && ex === S.exId) return null; // never link the answer to the exercise being solved
  if (S.mode === "ex" && !linkable(name, packOf(S.exId))) return null; // e.g. libft is forbidden in get_next_line
  if (S.mode !== "ex" && CATALOG[name].pack === "push_swap") return null; // rotate, same, at… are your own names in Free code
  const own = store.get("code:" + ex, null);
  if (own && S.status[ex] === "pass") return { code: own, from: "yours", unit: ex };
  return { code: refOf(ex).full, from: "built-in", unit: ex };
}

function analyze() {
  if (S.mode === "exam") { S.live = null; return; } // the exam gives no live feedback, like the real one
  if (S.mode === "ex" && kindOf(S.exId) === "make") { S.live = { program: null, error: null, fns: [], checks: [], norm: [], file: [] }; return; }
  try {
    const program = compile(assemble({ code: S.code, files: filesNow() }));
    const fns = program.items.filter((f) => f.k === "func" && f.file === "main");
    S.live = { program, error: null, fns, checks: fns.filter((f) => f.name !== "main").map((f) => checkFunction(program, f, { pack: S.mode === "ex" ? packOf(S.exId) : null })), norm: normCheck(program, S.code), file: fileCheck(program, S.code, { pack: S.mode === "ex" ? packOf(S.exId) : null }) };
  } catch (e) {
    if (!(e instanceof CSyntaxError)) throw e;
    S.live = { ...(S.live && !S.live.error ? S.live : { fns: [], checks: [], norm: [], file: [] }), error: { msg: e.message, line: e.line } };
  }
}

let worker = null, workerTimer = null;
function getWorker() {
  if (worker !== null) return worker;
  try {
    worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
    worker.onmessage = (ev) => onResults(ev.data);
    // module workers are missing in some browsers: fall back to running on the page
    worker.onerror = () => { worker = false; clearTimeout(workerTimer); if (S.pending) runInline(S.pending.msg); };
  } catch { worker = false; }
  return worker;
}

function runInline(msg) {
  const one = (a, trace) => {
    try { return { result: run(compile(a), { trace, quietFiles: ["lib"], maxSteps: trace ? 300000 : a.maxSteps || 150000, argv: a.argv }) }; }
    catch (e) { return e instanceof CSyntaxError ? { syntax: { msg: e.message, line: e.line } } : { crash: e.message }; }
  };
  const out = { id: msg.id };
  if (msg.trace) out.trace = one(msg.trace, true);
  if (msg.tests) out.tests = msg.tests.map((a) => { const r = one(a, false); return r.result ? summarize(r.result) : { ok: false, msgs: [r.syntax ? `Does not compile, line ${r.syntax.line}: ${r.syntax.msg}` : `Interpreter problem: ${r.crash}`] }; });
  onResults(out);
}

function currentHarness() {
  if (S.mode !== "ex") return null;
  const tests = testsOf(S.exId);
  const k = Math.min(S.selTest[S.exId] || 0, tests.length - 1);
  return { ...tests[k], index: k };
}

// headers and Makefiles are checked here, without the interpreter
function runStatic() {
  const n = S.exId;
  const res = testsOf(n).map((t) => { try { return t.run(S.code); } catch (e) { return { ok: false, msgs: [`The checker could not read this file: ${e.message}`] }; } });
  S.testRes[n] = res;
  // open the first failing check, unless one was picked
  if (S.selTest[n] == null) { const k = res.findIndex((r, i) => !r.ok && !testsOf(n)[i].bonus); if (k >= 0) S.selTest[n] = k; }
  S.blockers = [];
  S.status[n] = mandatoryOk(n, res) ? "pass" : "fail";
  store.set("status", S.status);
  S.stale = false;
  S.trace = null;
  S.pending = null;
  const mand = testsOf(n).filter((t) => !t.bonus), passed = mand.filter((t) => res[testsOf(n).indexOf(t)].ok).length;
  setLive(passed === mand.length ? `all ${mand.length} checks pass` : `${passed} of ${mand.length} checks pass`, passed === mand.length ? "ok" : "bad");
  renderAll();
}

function runNow() {
  if (S.mode === "exam") return;
  if (isStatic()) { runStatic(); return; }
  if (S.live && S.live.error) {
    // code that does not compile has no results and is not complete
    S.stale = false;
    S.trace = null;
    if (S.mode === "ex") { S.testRes[S.exId] = null; S.status[S.exId] = "fail"; store.set("status", S.status); }
    setLive(`line ${S.live.error.line}: ${S.live.error.msg}`, "bad");
    renderAll();
    return;
  }
  const harness = currentHarness();
  const files = filesNow();
  // a test whose input is too long to step through is run, not traced
  const traceA = !harness ? assemble({ code: S.code, library, files }) : harness.noTrace ? null : jobFor(harness, S.code, library, files);
  // Free code: main gets the arguments typed above the editor
  if (S.mode === "free") traceA.argv = shellWords(S.freeArgv) || [];
  const tests = S.mode === "ex" ? testsOf(S.exId).map((t) => jobFor(t, S.code, library, files)) : null;
  // a whole program sorting hundreds of numbers needs more than the usual few seconds
  const patience = tests && tests.some((a) => a.maxSteps > 5000000) ? 30000 : 5000;
  const id = ++S.seq;
  const msg = { id, trace: traceA, tests };
  S.pending = { id, traceA, harness, msg };
  setLive("running…", "busy");
  const w = getWorker();
  if (w) {
    clearTimeout(workerTimer);
    workerTimer = setTimeout(() => {
      // a run that never answers is stuck in a loop the step limit did not catch
      if (worker) worker.terminate();
      worker = null;
      if (S.pending && S.pending.id === id) { S.trace = null; setLive("stopped: the program ran for too long", "bad"); renderAll(); }
    }, patience);
    w.postMessage(msg);
  } else runInline(msg);
}

function onResults(out) {
  if (!S.pending || out.id !== S.pending.id) return;
  clearTimeout(workerTimer);
  const { traceA, harness } = S.pending;
  S.pending = null;
  S.stale = false;
  if (out.tests) {
    const res = out.tests.map((r, k) => finishResult(testsOf(S.exId)[k], r));
    S.testRes[S.exId] = res;
    S.blockers = blockersFor(S.exId, S.code, res);
    S.status[S.exId] = mandatoryOk(S.exId, res) && !S.blockers.length ? "pass" : "fail";
    store.set("status", S.status);
  }
  const liveFromResults = () => {
    const res = S.testRes[S.exId];
    const mand = testsOf(S.exId).map((x, k) => [x, res[k]]).filter(([x]) => !x.bonus), passed = mand.filter(([, r]) => r.ok).length;
    const all = mand.length === 1 ? "the test passes" : `all ${mand.length} tests pass`;
    const complete = S.status[S.exId] === "pass";
    setLive(passed === mand.length ? (complete ? all : `${all}, checks still failing`) : `${passed} of ${mand.length} tests pass`, complete ? "ok" : "bad");
  };
  if (!traceA) { S.trace = null; if (S.testRes[S.exId]) liveFromResults(); renderAll(); return; }
  const t = out.trace;
  if (t && t.result) {
    const program = compile(traceA);
    S.trace = { a: traceA, program, labels: labelsOf(program), result: t.result, harness };
    S.pos = pickPos();
    S.prevArrows = {};
    if (S.mode === "ex" && S.testRes[S.exId]) liveFromResults();
    else setLive(t.result.error ? "stopped with an error" : "ran to the end", t.result.error ? "bad" : "ok");
  } else {
    S.trace = null;
    setLive(t && t.syntax ? `does not compile: line ${t.syntax.line}` : "could not run", "bad");
  }
  renderAll();
}

// After you click a line, show memory at that line. Otherwise start where a
// student would: at the crash if there is one, else at the first call of the
// function being practised.
function pickPos() {
  const steps = S.trace.result.steps;
  if (S.follow) for (let k = steps.length - 1; k >= 0; k--) if (steps[k].file === "main" && steps[k].line === S.cursorLine && steps[k].kind !== "end") return k;
  if (S.trace.result.error) return steps.length - 1;
  const calls = outerCalls();
  // the first call whose check fails is the one worth watching
  return calls.find((k) => { const ev = expectAfter(k); return ev && !ev.ok; }) ?? calls[0] ?? 0;
}

// the first test check made after step k: the verdict on that call
function expectAfter(k) {
  const steps = S.trace.result.steps;
  for (let j = k + 1; j < steps.length; j++) { const ev = steps[j].events.find((x) => x.k === "expect"); if (ev) return ev; }
  return null;
}

// steps where the practised function is entered from outside (recursive calls do not count)
// calls into this file from outside it (the test driver): recursion and the file's own helpers do not count
function outerCalls() {
  if (!S.trace || S.mode !== "ex") return [];
  const mine = new Set(fnsOf(S.exId));
  return S.trace.result.steps.flatMap((s, k) => (s.kind === "enter" && mine.has(s.fn) && s.frames.filter((f) => mine.has(f.name)).length === 1 ? [k] : []));
}

// how an argument reads to a person: 'm' (109) for characters, "hi!" for strings
function argText(v, step) {
  if (v.kind === "ptr") {
    if (!v.init) return "?";
    if (v.target && v.target.null) return "NULL";
    const b = v.target && step.blocks.find((x) => x.id === v.target.block);
    if (b && /char/.test(b.elem) && b.elemSize === 1) {
      let s = "";
      for (let k = Math.floor(v.target.off / b.elemSize); k < b.cells.length && s.length < 24; k++) { const c = b.cells[k]; if (!c.init || c.raw === 0) break; s += c.text; }
      return JSON.stringify(s).replace(/\\\\/g, "\\");
    }
    return "pointer";
  }
  if (v.kind === "char" || ((v.kind === "int") && /^(c|ch)$/.test(v.name))) {
    const n = Number(v.kind === "char" ? v.num : v.text);
    return n >= 32 && n < 127 ? `'${String.fromCharCode(n)}' (${n})` : String(n);
  }
  return v.text;
}

function renderCtx() {
  const el = $("ctx");
  const calls = outerCalls();
  if (S.mode !== "ex" || !S.trace || !S.trace.harness) { el.hidden = true; return; }
  el.hidden = false;
  const steps = S.trace.result.steps;
  const name = S.trace.harness.name.replace(/^bonus: /, "");
  let h = `<span class="ctx-test">Test <b>${esc(name)}</b></span>`;
  // a program test runs your own main: show the command it stands for
  if (S.trace.harness.argv) {
    const args = S.trace.harness.argv, shown = args.length > 12 ? [...args.slice(0, 11), `… ${args.length - 11} more`] : args;
    el.innerHTML = h + `<span class="ctx-call"><code>$ ./push_swap ${esc(shown.map((a) => (a === "" || /\s/.test(a) ? `"${a}"` : a)).join(" "))}</code></span>`;
    return;
  }
  const cur = [...calls].reverse().find((k) => k <= S.pos);
  if (!calls.length) h += `<span class="ctx-call">${esc(fnsOf(S.exId).join("(), "))}() ${fnsOf(S.exId).length > 1 ? "are" : "is"} never called in this run.</span>`;
  else if (cur == null) h += `<span class="ctx-call">Before the first call of <code>${esc(steps[calls[0]].fn)}()</code></span><span class="ctx-acts"><button class="mini" data-goto="${calls[0]}">Go to the first call</button></span>`;
  else {
    const ci = calls.indexOf(cur), st = steps[cur], fr = st.frames[st.frames.length - 1];
    const args = fr.vars.filter((v) => v.param).map((v) => argText(v, st)).join(", ");
    const exp = expectAfter(cur);
    h += `<span class="ctx-call">Call ${ci + 1} of ${calls.length}: <code>${esc(st.fn)}(${esc(args)})</code></span>`;
    if (exp) h += `<span class="ctx-exp ${exp.ok ? "ok" : "bad"}">${exp.ok ? "✓" : "✗"} ${esc(tidy(exp.msg))}</span>`;
    h += `<span class="ctx-acts"><button class="mini" data-goto="${cur}">Start this call</button>${calls[ci + 1] != null ? `<button class="mini" data-goto="${calls[ci + 1]}">Next call</button>` : ""}</span>`;
  }
  el.innerHTML = h;
}

function setLive(text, cls) { const el = $("live"); el.textContent = text; el.className = "hint " + (cls || ""); }

/* ---------------- editor ---------------- */

const ta = $("code"), hl = $("hl"), gutter = $("gutter");

function syntax(line) {
  if (/^\s*#/.test(line)) return `<span class="tok-p">${esc(line)}</span>`;
  const re = /(\/\* ▢ \d+:.*?\*\/)|(\/\/.*$|\/\*.*?(?:\*\/|$))|('(?:\\.|[^'\\])*')|("(?:\\.|[^"\\])*")|\b(while|if|return|else|sizeof|for|do|break|continue|typedef|struct|static)\b|\b(size_t|char|const|void|unsigned|signed|int|long|short|t_list)\b|\b(NULL|0x[0-9a-fA-F]+|\d+)\b/g;
  let out = "", last = 0, m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    const c = m[1] ? "b" : m[2] ? "c" : m[3] || m[4] ? "s" : m[5] ? "k" : m[6] ? "t" : "n";
    out += `<span class="tok-${c}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}

function lineMarks() {
  const s = snap();
  const marks = { main: {}, test: {} };
  if (s) {
    const off = (f, l) => (f === "test" ? testLine(S.trace.a, l) : l);
    if (s.prevLine && marks[s.prevFile]) marks[s.prevFile][off(s.prevFile, s.prevLine)] = "prev";
    if (s.line && marks[s.file] && s.kind !== "end") marks[s.file][off(s.file, s.line)] = s.kind === "error" ? "err" : "cur";
  } else if (S.live && S.live.error) marks.main[S.live.error.line] = "err";
  return marks;
}

function renderEditor(anim = false) {
  const lines = S.code.split("\n");
  const marks = lineMarks().main;
  hl.innerHTML = lines.map((l, k) => `<span class="l${marks[k + 1] ? " " + marks[k + 1] : ""}">${syntax(l) || " "}</span>`).join("");
  gutter.innerHTML = lines.map((_, k) => {
    const m = marks[k + 1];
    return `<div class="${m || ""}"><span class="mk">${m === "cur" ? "▶" : m === "err" ? "✕" : ""}</span>${k + 1}</div>`;
  }).join("");
  // the current-line bar glides to the next line instead of jumping
  const cur = Object.keys(marks).find((k) => marks[k] === "cur");
  const bar = $("curbar");
  bar.hidden = !cur;
  if (cur) {
    bar.classList.toggle("glide", anim);
    bar.style.setProperty("--line", cur - 1);
    clearTimeout(bar.glideTimer);
    if (anim) bar.glideTimer = setTimeout(() => bar.classList.remove("glide"), dur() + 50);
  }
  syncScroll();
}

// size the editor to its file once, when a file opens; after that the user may drag it
function fitEditor() {
  const lines = S.code.split("\n").length;
  // the exam editor matches the terminal beside it: a whole file is written there
  const h = S.mode === "exam" ? 560 : Math.max(200, Math.min(440, lines * 21 + 24));
  $("editor").style.height = (matchMedia("(max-width: 960px)").matches ? Math.min(h, 360) : h) + "px";
}

function syncScroll() {
  hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gutter.scrollTop = ta.scrollTop;
  $("curbar").style.setProperty("--st", ta.scrollTop + "px");
}

function scrollToLine(line) {
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 21;
  const y = (line - 1) * lh;
  if (y < ta.scrollTop + lh || y > ta.scrollTop + ta.clientHeight - lh * 3) ta.scrollTop = Math.max(0, y - ta.clientHeight / 3);
  syncScroll();
}

function insertText(text) {
  ta.focus();
  if (!document.execCommand || !document.execCommand("insertText", false, text)) {
    ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
    ta.dispatchEvent(new Event("input"));
  }
}

let liveTimer = null;
function onCodeChanged() {
  S.code = ta.value;
  store.set(codeKey(), S.code);
  if (S.mode === "exam") { renderEditor(); return; }
  // results belong to the code that produced them: anything in flight is dropped
  S.pending = null;
  S.seq++;
  if (!S.stale) { S.stale = true; renderTests(); renderBadge(); }
  renderEditor();
  renderStepbar();
  clearTimeout(liveTimer);
  setLive("waiting for you to pause…", "busy");
  if (S.code.length > MAX_CODE) { setLive(`file is over ${MAX_CODE / 1000} KB: too large to run here`, "bad"); return; }
  liveTimer = setTimeout(() => { analyze(); runNow(); }, 450);
}

ta.addEventListener("input", onCodeChanged);
ta.addEventListener("scroll", syncScroll);
ta.addEventListener("keydown", (e) => {
  if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); insertText("\t"); }
  else if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
    const before = ta.value.slice(0, ta.selectionStart);
    const indent = /^[\t ]*/.exec(before.slice(before.lastIndexOf("\n") + 1))[0];
    const extra = /\{\s*$/.test(before) ? "\t" : "";
    e.preventDefault(); insertText("\n" + indent + extra);
  }
});
const trackCursor = () => {
  const line = ta.value.slice(0, ta.selectionStart).split("\n").length;
  if (line === S.cursorLine) return;
  S.cursorLine = line;
  S.follow = true;
  if (S.trace) {
    const steps = S.trace.result.steps;
    for (let k = steps.length - 1; k >= 0; k--) if (steps[k].file === "main" && steps[k].line === line && steps[k].kind !== "end") { stop(); S.pos = k; renderStep(false); return; }
    $("viewHint").textContent = `line ${line} did not run in this test`;
  } else renderFlow();
};
ta.addEventListener("keyup", trackCursor);
ta.addEventListener("click", trackCursor);

/* ---------------- narration ---------------- */

const snap = () => (S.trace ? S.trace.result.steps[S.pos] : null);
function where(file, line, fn) {
  if (file === "test") return `test line ${testLine(S.trace.a, line)}`;
  if (file === "lib") return `inside the linked ${fn || "library"}()`;
  return `line ${line}`;
}

function renderNarr() {
  const s = snap();
  if (!S.trace) {
    const err = S.live && S.live.error;
    if (isStatic()) {
      $("narr").innerHTML = `<p>${kindOf(S.exId) === "make" ? "A Makefile does not run here. The Output panel shows what <code>make</code> would print, and the checks test your rules like an evaluation." : "A header only declares things, so nothing runs. The checks read it the way cc and norminette do."}</p>`;
      return;
    }
    const t = currentHarness();
    if (t && t.noTrace && !err && !S.pending) { $("narr").innerHTML = "<p>This input is too long to step through: its result is in the Tests panel. Pick a shorter test to watch your program run.</p>"; return; }
    $("narr").innerHTML = err
      ? `<div class="banner error">Line ${err.line}: ${esc(err.msg)}</div>`
      : `<p>${S.mode === "free" && S.live && !S.live.fns.some((f) => f.name === "main") ? "Add a <code>main</code> that calls your function to see it run." : "Waiting for the first run…"}</p>`;
    return;
  }
  const r = S.trace.result;
  const did = [], banners = [];
  const shown = new Set(s.blocks.map((b) => b.id));
  let reads = 0;
  for (const ev of s.events) {
    if (ev.k === "read") did.push(ev.count < 0 ? `<code>read(${ev.fd}, …)</code> failed: fd ${ev.fd} is not open, so it returned -1.` : ev.count === 0 ? `<code>read(${ev.fd}, …)</code> returned 0: the end of the file.` : `<code>read(${ev.fd}, …)</code> copied <b>${ev.count}</b> byte${ev.count === 1 ? "" : "s"} into the buffer${ev.count < ev.want ? ` (asked for ${ev.want})` : ""}.`);
    else if (ev.k === "open") did.push(`Opened <code>${esc(ev.name)}</code> as fd <b>${ev.fd}</b>.`);
    else if (ev.k === "va") did.push(ev.what === "start" ? `<code>va_start</code>: ${ev.total} extra argument${ev.total === 1 ? " is" : "s are"} ready to be read.` : ev.what === "arg" ? `<code>${esc(ev.label)}</code> took extra argument <b>${ev.index} of ${ev.total}</b>: <b>${esc(ev.text)}</b>.` : "<code>va_end</code>: finished with the extra arguments.");
    else if (ev.bad) did.push(`Tried to ${ev.k === "w" ? "write" : "read"} <code>${esc(ev.label || "memory")}</code>, outside any valid block.`);
    else if (ev.k === "cond") did.push(`<code>${esc(ev.label)}</code> was <b>${ev.result ? "true" : "false"}</b>${ev.loop ? (ev.result ? ", so the loop body runs" : ", so the loop ends") : ev.result ? ", so the if branch runs" : ", so the if branch is skipped"}.`);
    else if (ev.k === "w" && ev.label && ev.text != null && !/^argument/.test(ev.label)) did.push(`Wrote <code>${esc(ev.label)}</code> = <b>${esc(ev.text || "")}</b>.`);
    else if (ev.k === "r" && ev.label && shown.has(ev.block) && /[[*>]/.test(ev.label) && reads < 3 && ev.text) { reads++; did.push(`Read <code>${esc(ev.label)}</code> → <b>${esc(ev.text)}</b>.`); }
    else if (ev.k === "call" && !ev.builtin && S.trace.program.items.some((f) => f.k === "func" && f.name === ev.name && f.file === "lib")) did.push(`Called the linked <code>${esc(ev.name)}()</code>${linkedFrom(ev.name)}.`);
    else if (ev.k === "free") did.push("Freed a heap block.");
    else if (ev.k === "note") did.push(esc(ev.msg));
    else if (ev.k === "out") did.push(`Printed <code>${esc(JSON.stringify(ev.text))}</code>.`);
    else if (ev.k === "warn") banners.push(`<div class="banner warn">${esc(ev.msg)}</div>`);
    else if (ev.k === "expect") banners.push(`<div class="banner ${ev.ok ? "ok" : "error"}">${ev.ok ? "Check passed" : "Check failed"}: ${esc(ev.msg)}</div>`);
  }
  let head;
  const label = S.trace.labels.get(s.node);
  switch (s.kind) {
    case "enter": head = `Called <code>${esc(plainName(s.fn))}()</code>. A new stack frame opens and each parameter gets a copy of its argument.`; break;
    case "return": head = s.retVal != null ? `<code>${esc(plainName(s.retFn))}()</code> returns <b>${esc(s.retVal)}</b>. Its frame disappears on the next step.` : `<code>${esc(plainName(s.retFn))}()</code> is finished. Its frame disappears on the next step.`; break;
    case "end":
      head = `Finished.`;
      if (s.leaks && s.leaks.length) banners.push(`<div class="banner error">Memory leak: ${s.leaks.map((l) => `${l.size} bytes from ${where(lineFile(l.line), l.line)}`).join(", ")} never freed.</div>`);
      break;
    case "error": head = `Stopped ${s.line ? "at " + where(s.file, s.line, s.fn) : ""}.`; banners.push(`<div class="banner error">${esc(plainName(s.error.msg))}</div>`); break;
    default: head = `Next: ${where(s.file, s.line, s.fn)}${label ? ` <code>${esc(label)}</code>` : ""}`;
  }
  let h = "";
  if (did.length) h += `<ul>${did.slice(0, 6).map((d) => `<li>${d}</li>`).join("")}${did.length > 6 ? `<li>and ${did.length - 6} more</li>` : ""}</ul>`;
  h += `<p>${head}</p>` + banners.join("");
  if (r.error && s.kind !== "error") h += `<p><button class="link" id="jumpErr">Jump to the error</button></p>`;
  $("narr").innerHTML = h;
  const j = $("jumpErr");
  if (j) j.onclick = () => go(r.steps.length - 1);
}

const lineFile = (line) => (line <= S.trace.a.mainEnd ? "main" : line <= S.trace.a.libEnd ? "lib" : "test");
function linkedFrom(name) {
  const d = S.trace.a.deps.find((x) => x.name === name);
  return d ? (d.from === "yours" ? " (your passing version)" : " (built-in version)") : "";
}

/* ---------------- memory ---------------- */

// what a header gives the files that include it, or where a Makefile's output goes
function staticView() {
  if (kindOf(S.exId) === "make") return `<p class="empty">A Makefile has no memory to show. Look at the Output panel: it is what <code>make</code> would print, run twice.</p>`;
  const p = S.live && S.live.program;
  if (!p) return `<p class="empty">${S.live && S.live.error ? "Fix the error to see what this header declares." : "Nothing declared yet."}</p>`;
  const types = [...p.typedefs].filter(([name, t]) => t.k === "struct" && t.fields && /^t_/.test(name));
  const protos = p.items.filter((it) => it.k === "proto");
  let h = `<div class="sec">What ${esc(fileOf(S.exId))} gives every file that includes it</div>`;
  for (const [name, t] of types) h += `<div class="frame static-f"><div class="frame-h">${esc(name)}<span>struct ${esc(t.tag || "")}</span></div>${t.fields.map((f) => `<div class="var"><span class="vn">${esc(f.name)}</span><span class="vt">${esc(typeName(f.type))}</span></div>`).join("")}</div>`;
  h += `<div class="sec">${protos.length} prototype${protos.length === 1 ? "" : "s"}</div><ul class="decls">${protos.map((it) => `<li><code>${esc(typeName(it.type, it.name))}</code></li>`).join("")}</ul>`;
  return h;
}

function renderMemory(anim = false) {
  const s = snap();
  const mem = $("mem");
  if (!s) {
    mem.innerHTML = isStatic() ? staticView() : `<p class="empty">Memory appears here while your code runs: each function call gets a stack frame, and every array, string literal and malloc block is drawn byte by byte.</p>`;
    S.arrowList = null;
    return;
  }
  const blocks = new Map(s.blocks.map((b) => [b.id, b]));
  const cellMarks = new Map();
  const ghost = new Map();
  const mark = (bid, idx, cls, tag) => {
    const k = bid + ":" + idx;
    const m = cellMarks.get(k) || { cls: new Set(), tags: [] };
    if (cls) m.cls.add(cls);
    if (tag && !m.tags.includes(tag)) m.tags.push(tag);
    cellMarks.set(k, m);
  };
  const writtenBlocks = new Set();
  for (const ev of s.events) {
    if (ev.k !== "r" && ev.k !== "w") continue;
    if (ev.k === "w") writtenBlocks.add(ev.block);
    const b = blocks.get(ev.block);
    if (!b) continue;
    const first = Math.floor((ev.addr - b.addr) / b.elemSize);
    const last = Math.floor((ev.addr + ev.size - 1 - b.addr) / b.elemSize);
    for (let c = first; c <= last && c - first < 64; c++) {
      mark(b.id, c, ev.bad ? "bad" : ev.k === "w" ? "write" : "read", c === first && ev.label && ev.label.length <= 12 ? ev.label : null);
      if (c >= b.count) ghost.set(b.id, Math.max(ghost.get(b.id) || 0, c));
    }
  }
  const arrows = [];
  let colorN = 0;
  const dot = (key, target) => {
    if (!target || target.null || target.fn || target.wild || target.va) return "";
    const color = PTR[colorN++ % PTR.length];
    arrows.push({ key, target, color, dangling: target.dead });
    return `<span class="dot" data-src="${key}" style="background:${color}"></span>`;
  };
  const ptrText = (c) => {
    if (!c.init) return '<span class="unk">?</span>';
    if (c.target && c.target.fn) return `${esc(c.target.fn)}()`;
    if (c.target && c.target.null) return "NULL";
    if (c.target && c.target.wild) return `${esc(c.text)} (wild)`;
    if (c.target && c.target.va) { const va = c.target.va; return va.ended ? '<span class="unk">ended</span>' : `<span class="va-next">next: ${va.next + 1} of ${va.total}</span>`; }
    return `<span class="unk">${esc(c.text)}</span>`;
  };
  const topFrame = s.frames[s.frames.length - 1];

  const varRow = (v, key, sub = false, blockId = null, rowKey = null) => {
    let val;
    if (v.kind === "ptr") {
      val = `${dot(key, v.target)}${ptrText(v)}`;
      if (v.init && v.target && v.target.block && topFrame && key.startsWith(topFrame.id + ".")) {
        const b = blocks.get(v.target.block);
        if (b) mark(b.id, v.target.pastEnd ? b.count : Math.floor(v.target.off / b.elemSize), null, v.name);
      }
    } else if (v.kind === "arr") val = `${dot(key, { block: v.block, off: 0 })}<span class="unk">array</span>`;
    else if (v.kind === "struct") val = `<span class="unk">struct</span>`;
    else if (v.kind === "varargs") {
      // the ... arguments of this call, the next one va_arg will take highlighted
      const items = v.items.map((t, k) => `<span class="va-item${k === v.next ? " next" : v.next != null && k < v.next ? " used" : ""}">${esc(t)}</span>`).join("");
      return `<div class="var varargs"><span class="vn">...</span><span class="vt">${esc(v.type)}</span><span class="va-items">${items || '<span class="unk">none</span>'}</span></div>`;
    }
    else val = v.init ? esc(v.kind === "char" ? `${v.num} '${v.text}'` : v.text) : '<span class="unk">?</span>';
    const changed = blockId != null && writtenBlocks.has(blockId);
    const nullCls = v.kind === "ptr" && v.target && v.target.null ? " null" : "";
    let h = `<div class="var${sub ? " sub" : ""}"${rowKey ? ` data-key="${esc(rowKey)}"` : ""}><span class="vn">${esc(v.name)}</span><span class="vt" title="${esc(v.type || "")}">${esc(v.type || "")}</span><span class="vv${changed ? " changed" : ""}${nullCls}" data-vkey="${esc(key)}" ${blockId != null ? `data-varblock="${blockId}"` : ""}>${val}</span></div>`;
    if (v.kind === "struct") h += v.fields.map((f) => varRow({ ...f }, `${key}.${f.name}`, true)).join("");
    return h;
  };

  let h = '<div class="sec">Stack frames</div><div class="frames">';
  s.frames.forEach((f, fi) => {
    const top = fi === s.frames.length - 1;
    if (f.isStatic) {
      // static locals and globals: they stay here between calls
      h += `<div class="frame static-f" data-key="f0"><div class="frame-h">static memory<span>kept between calls</span></div>`;
      h += f.vars.map((v) => varRow({ ...v, type: v.owner ? `${v.type} · ${plainName(v.owner)}()` : v.type }, `0.${v.owner || "g"}.${v.name}`, false, v.block, `v0/${v.owner || "g"}.${v.name}`)).join("") + "</div>";
      return;
    }
    const linked = S.trace.program.items.some((it) => it.k === "func" && it.name === f.name && it.file === "lib");
    const state = top ? (s.kind === "error" ? "crashed here" : "running") : "waiting";
    h += `<div class="frame${top && s.frames.filter((x) => !x.isStatic).length > 1 ? " top-f" : ""}" data-key="f${f.id}"><div class="frame-h">${esc(plainName(f.name))}()<span>${linked ? "linked · " : ""}${state}</span></div>`;
    h += f.vars.length ? f.vars.map((v) => varRow(v, `${f.id}.${v.name}`, false, v.block, `v${f.id}/${v.name}`)).join("") : '<div class="none">no variables yet</div>';
    h += "</div>";
  });
  h += "</div>";

  // open files: what read() has consumed is dimmed, the cursor marks the next byte
  if (s.files && s.files.length) {
    h += '<div class="sec">Open files</div><div class="files">';
    for (const f of s.files) {
      const show = (b) => (b === 10 ? "\\n" : b === 9 ? "\\t" : b >= 32 && b < 127 ? String.fromCharCode(b) : "·");
      let cells = f.bytes.map((b, k) => `<div class="fcell${k < f.pos ? " used" : ""}${k === f.pos ? " cursor" : ""}${b === 10 ? " nl" : ""}"><span class="tag">${k === f.pos ? "next" : ""}</span><span class="box">${esc(show(b))}</span></div>`).join("");
      if (f.size > f.bytes.length) cells += `<span class="more">+${f.size - f.bytes.length} more</span>`;
      cells += `<div class="fcell eof${f.pos >= f.size ? " cursor" : ""}"><span class="tag">${f.pos >= f.size ? "next" : ""}</span><span class="box">EOF</span></div>`;
      h += `<div class="file"><div class="block-h"><b>fd ${f.fd}</b><span class="fname">${esc(f.name)}</span><span>read ${f.pos} of ${f.size} bytes</span></div><div class="cells-wrap"><div class="cells">${cells}</div></div></div>`;
    }
    h += "</div>";
  }

  const blockHtml = [];
  // arrays first, then heap, then literals: most pointers then run downwards
  const order = { stack: 0, global: 1, heap: 2, rodata: 3 };
  // a freed block stays on screen for the step that frees it, or while something still points at it
  const freedNow = new Set(s.events.filter((ev) => ev.k === "free").map((ev) => ev.addr));
  const pointedAt = new Set(arrows.map((a) => a.target.block));
  for (const b of [...s.blocks].sort((x, y) => order[x.kind] - order[y.kind] || x.addr - y.addr)) {
    if (!b.alive && !freedNow.has(b.addr) && !pointedAt.has(b.id)) continue;
    const where = b.kind === "heap" ? `malloc'd on line ${b.line}` : b.kind === "rodata" ? "string literal" : b.owner ? `in ${b.owner}()` : "global";
    const region = !b.alive ? '<span class="region freed">freed</span>' : b.lost ? '<span class="region leak">leaked</span>' : `<span class="region ${b.kind}">${b.kind === "rodata" ? "read-only" : b.kind === "global" ? "static" : b.kind}</span>`;
    const detail = `${where} · ${b.count} × ${esc(b.elem)} · 0x${b.addr.toString(16)}`;
    let cells = "";
    const pastEndTargets = arrows.some((a) => a.target.block === b.id && a.target.pastEnd);
    const n = Math.max(b.cells.length, (ghost.get(b.id) ?? -1) + 1);
    for (let k = 0; k < n; k++) {
      const c = b.cells[k];
      const m = cellMarks.get(b.id + ":" + k);
      const cls = m ? [...m.cls].join(" ") : "";
      const tag = m ? m.tags.join(" ") : "";
      if (!c) {
        cells += `<div class="cell ghost ${cls}" data-cell="${b.id}:${k}"><span class="tag">${esc(tag)}</span><span class="box">!</span><span class="idx">past end</span></div>`;
        continue;
      }
      if (c.kind === "struct") {
        cells += `<div class="scell ${cls}" data-cell="${b.id}:${k}"><div class="frame-h">${b.count > 1 ? `[${k}]` : "node"}<span>${esc(b.elem)}</span></div>${c.fields.map((f) => varRow(f, `b${b.id}.${k}.${f.name}`, false)).join("")}</div>`;
        continue;
      }
      let inner, kcls = "";
      if (c.kind === "ptr") {
        const t = c.target;
        inner = dot(`b${b.id}.${k}`, t) + (!c.init ? "?" : t && t.null ? '<span class="box small">NULL</span>' : t && (t.fn || t.wild) ? `<span class="box small">${esc(t.fn ? t.fn + "()" : c.text)}</span>` : "");
        kcls = " wide";
      } else inner = esc(c.text);
      if (c.kind === "char" && c.init && c.raw === 0) kcls += " nul";
      if (!c.init) kcls += " uninit";
      const small = c.kind === "int" && c.text.length > 4 ? " small" : "";
      cells += `<div class="cell${kcls} ${cls}" data-cell="${b.id}:${k}"><span class="tag">${esc(tag)}</span><span class="box${small}">${inner}</span><span class="idx">${k}</span></div>`;
    }
    if (b.more) cells += `<span class="more">+${b.more} more</span>`;
    if (pastEndTargets && !ghost.has(b.id)) cells += `<div class="cell pastend" data-cell="${b.id}:${b.count}"><span class="tag">${esc((cellMarks.get(b.id + ":" + b.count) || { tags: [] }).tags.join(" "))}</span><span class="box">end</span><span class="idx">${b.count}</span></div>`;
    blockHtml.push(`<div class="block${b.alive ? "" : " freed"}${b.lost ? " lost" : ""}${b.lost && s.kind === "end" ? " pulse" : ""}" data-key="b${b.id}" data-heap="${b.kind === "heap"}"><div class="block-h"><b>${esc(b.name || "block")}</b>${region}<span>${detail}</span></div><div class="cells-wrap"><div class="cells">${cells}</div></div></div>`);
  }
  h += `${blockHtml.length ? '<div class="sec">Arrays, strings and heap</div>' : ""}<div class="blocks">${blockHtml.join("")}</div>`;
  h += '<svg class="arrows" id="arrows" aria-hidden="true"></svg>';
  // measure the old layout before replacing it, so things can move from where they were
  const before = anim ? measure(mem) : null;
  mem.innerHTML = h;
  mem.classList.toggle("anim", !!anim);
  mem.classList.toggle("narrow", mem.clientWidth < 460);
  const leaving = before ? keepLeaving(mem, before) : [];
  S.tracking = 0;
  S.arrowList = arrows;
  S.arrowBlocks = blocks;
  requestAnimationFrame(() => {
    const from = drawArrows(anim, before);
    if (!before) return;
    animateMemory(mem, before, s, leaving);
    trackArrows(dur() + 140, from || {});
  });
}

/* ---------------- animation (FLIP: measure, re-render, play the difference) ---------------- */

const dur = () => (S.timer ? 380 : 320);
const EASE = "cubic-bezier(.2, .7, .2, 1)";
const lerp = (x, y, t) => x + (y - x) * t;

// Before a re-render: where every keyed element is, and the element itself.
// The old elements are kept so the ones that disappear can fold away in place.
function measure(mem) {
  const base = mem.getBoundingClientRect();
  const rel = (r) => ({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
  const nodes = new Map(), vals = new Map();
  for (const el of mem.querySelectorAll("[data-key]")) {
    if (el.closest(".leaving")) continue;
    const parent = el.parentElement.closest("[data-key]");
    let prev = el.previousElementSibling;
    while (prev && !prev.dataset.key) prev = prev.previousElementSibling;
    const box = el.parentElement.closest(".frames, .blocks");
    nodes.set(el.dataset.key, {
      el, rect: rel(el.getBoundingClientRect()), freed: el.classList.contains("freed"),
      parentKey: parent ? parent.dataset.key : null, prevKey: prev ? prev.dataset.key : null,
      container: box ? (box.classList.contains("frames") ? ".frames" : ".blocks") : null,
    });
  }
  for (const el of mem.querySelectorAll("[data-vkey]")) vals.set(el.dataset.vkey, el.textContent);
  return { nodes, vals, geom: S.arrowGeom || {} };
}

// Frames, blocks and variables that are gone go back where they were, as
// pictures, so the layout does not jump; animateMemory then folds them away.
function keepLeaving(mem, before) {
  const out = [];
  const now = new Set([...mem.querySelectorAll("[data-key]")].map((e) => e.dataset.key));
  for (const [key, info] of before.nodes) {
    if (now.has(key) || (info.parentKey && !now.has(info.parentKey))) continue; // it leaves with its parent
    const parent = info.parentKey ? mem.querySelector(`[data-key="${CSS.escape(info.parentKey)}"]`) : info.container && mem.querySelector(info.container);
    if (!parent) continue;
    const el = info.el;
    for (const n of [el, ...el.querySelectorAll("*")]) for (const k of ["key", "vkey", "src", "cell", "varblock"]) delete n.dataset[k];
    el.classList.add("leaving");
    const prev = info.prevKey && parent.querySelector(`:scope > [data-key="${CSS.escape(info.prevKey)}"]`);
    const head = parent.querySelector(":scope > .frame-h");
    if (prev) prev.after(el); else if (head) head.after(el); else parent.prepend(el);
    out.push({ el, h: info.rect.h });
  }
  return out;
}

function animateMemory(mem, before, s, leaving) {
  const base = mem.getBoundingClientRect();
  const D = dur();
  // copies fly between cells measured where they end up, before anything moves
  flyCopies(mem, s, D);
  for (const el of mem.querySelectorAll("[data-key]")) {
    const key = el.dataset.key;
    const r = el.getBoundingClientRect();
    const old = before.nodes.get(key);
    if (old) {
      // frames, blocks and variables that shifted glide to their new place
      const dx = old.rect.x - (r.left - base.left), dy = old.rect.y - (r.top - base.top);
      if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: D, easing: EASE });
      if (key[0] === "b" && el.classList.contains("freed") && !old.freed) crumble(el, D);
    } else if (key[0] === "f" || key[0] === "v") {
      el.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: D, easing: EASE });
    } else if (key[0] === "b" && el.dataset.heap === "true") {
      // a new malloc block grows in cell by cell
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D / 2 });
      el.querySelectorAll(".cell, .scell").forEach((c, k) => c.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "none" }], { duration: D, delay: Math.min(k, 16) * 30, easing: EASE, fill: "backwards" }));
    }
  }
  // what is gone fades and folds its height (and margin) to nothing, so the rest closes up smoothly
  for (const { el, h } of leaving) {
    const cs = getComputedStyle(el);
    el.animate([
      { opacity: 1, height: h + "px", marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom },
      { opacity: 0, height: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px" },
    ], { duration: D, easing: EASE, fill: "forwards" }).onfinish = () => el.remove();
  }
  // values that changed flip to the new one
  for (const el of mem.querySelectorAll("[data-vkey]")) {
    const old = before.vals.get(el.dataset.vkey);
    if (old != null && old !== el.textContent) el.animate([{ transform: "rotateX(90deg)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: D, easing: EASE });
  }
}

function crumble(el, D) {
  el.animate([{ opacity: 1, transform: "none" }, { opacity: 0.55, transform: "scale(.97)" }], { duration: D * 1.4, easing: EASE });
  el.querySelectorAll(".box").forEach((b, k) => b.animate([{ transform: "none" }, { transform: "translateY(3px) rotate(4deg)" }, { transform: "none" }], { duration: D, delay: Math.min(k, 12) * 25 }));
}

// d[i] = s[i]: a copy of the byte travels from the cell it was read from to the one written
function flyCopies(mem, s, D) {
  const shown = new Set(s.blocks.map((b) => b.id));
  const byId = new Map(s.blocks.map((b) => [b.id, b]));
  const cellOf = (ev) => { const b = byId.get(ev.block); return b && mem.querySelector(`[data-cell="${b.id}:${Math.floor((ev.addr - b.addr) / b.elemSize)}"] .box`); };
  const base = mem.getBoundingClientRect();
  let lastRead = null, flown = 0;
  for (const ev of s.events) {
    if (ev.k === "r" && shown.has(ev.block) && ev.size <= 8) lastRead = ev;
    if (ev.k !== "w" || !lastRead || !shown.has(ev.block) || ev.text !== lastRead.text || ev.addr === lastRead.addr || flown >= 3) continue;
    const from = cellOf(lastRead), to = cellOf(ev);
    lastRead = null;
    if (!from || !to) continue;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const fly = document.createElement("div");
    fly.className = "fly";
    fly.textContent = to.textContent;
    Object.assign(fly.style, { left: a.left - base.left + "px", top: a.top - base.top + "px", width: a.width + "px", height: a.height + "px" });
    mem.appendChild(fly);
    const dx = b.left - a.left, dy = b.top - a.top;
    fly.animate([
      { transform: "none", opacity: 0.95 },
      { transform: `translate(${dx / 2}px, ${dy / 2 - 26}px) scale(1.1)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.3 },
    ], { duration: D * 1.5, easing: "ease-in-out" }).onfinish = () => fly.remove();
    flown++;
  }
}

function arrowPath(sx, sy, ex, ey, side) {
  if (!side) {
    const bend = Math.max(24, (ey - sy) * 0.45);
    return `M ${sx} ${sy} C ${sx} ${sy + bend}, ${ex} ${ey - bend}, ${ex} ${ey}`;
  }
  const out = Math.max(sx, ex) + 26;
  return `M ${sx} ${sy} C ${out} ${sy}, ${out} ${ey}, ${ex} ${ey}`;
}

// where an arrow starts and ends right now: elements may be in the middle of moving
function arrowGeom(a, mem, base) {
  const from = mem.querySelector(`[data-src="${CSS.escape(a.key)}"]`);
  if (!from) return null;
  const b = S.arrowBlocks.get(a.target.block);
  const to = b ? mem.querySelector(`[data-cell="${b.id}:${a.target.pastEnd ? b.count : Math.floor(a.target.off / b.elemSize)}"]`) : mem.querySelector(`[data-varblock="${a.target.block}"]`);
  if (!to) return null;
  const r1 = from.getBoundingClientRect(), r2 = to.getBoundingClientRect();
  const sx = r1.left + r1.width / 2 - base.left, sy = r1.top + r1.height / 2 - base.top;
  // below the source: drop in from above; beside or above: come in from the right edge
  const side = !(r2.top > r1.bottom + 8);
  const ex = side ? r2.right - base.left + 2 : r2.left + Math.min(r2.width / 2, 20) - base.left;
  const ey = side ? r2.top + r2.height / 2 - base.top : r2.top - base.top - 2;
  return { sx, sy, ex, ey, side, to: to.dataset.cell || "v" + a.target.block };
}

function drawArrows(animate, before) {
  const mem = $("mem"), svg = $("arrows");
  if (!svg || !S.arrowList || S.tab !== "mem") return null;
  const base = mem.getBoundingClientRect();
  const defs = "<defs>" + PTR.map((c, i) => `<marker id="am${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:${c}"/></marker>`).join("") + "</defs>";
  let paths = "";
  const geom = {}, from = {};
  for (const a of S.arrowList) {
    const g = arrowGeom(a, mem, base);
    if (!g) continue;
    geom[a.key] = g;
    const old = animate && before && before.geom[a.key];
    // a pointer that now points somewhere else slides its head over from the old target
    if (old && old.to !== g.to) from[a.key] = old;
    const fresh = animate && !old && !reduceMotion();
    const d = from[a.key] ? arrowPath(g.sx, g.sy, old.ex, old.ey, g.side) : arrowPath(g.sx, g.sy, g.ex, g.ey, g.side);
    paths += `<path data-akey="${esc(a.key)}" class="${fresh ? "draw" : ""}${a.dangling ? " dang" : ""}" d="${d}" style="stroke:${a.dangling ? "var(--bad)" : a.color}" marker-end="url(#am${PTR.indexOf(a.color)})"/>`;
  }
  svg.innerHTML = defs + paths;
  svg.querySelectorAll("path.draw").forEach((p) => { const L = p.getTotalLength(); p.style.setProperty("--len", L); p.style.strokeDasharray = L; });
  S.arrowGeom = geom;
  return from;
}

// redraw every arrow from where its two ends are now; `from` slides retargeted heads over
function updateArrows(e = 1, from = {}) {
  const mem = $("mem"), svg = $("arrows");
  if (!svg || !S.arrowList || S.tab !== "mem") return;
  const base = mem.getBoundingClientRect();
  for (const a of S.arrowList) {
    const p = svg.querySelector(`[data-akey="${CSS.escape(a.key)}"]`);
    const g = p && arrowGeom(a, mem, base);
    if (!g) continue;
    const o = from[a.key];
    p.setAttribute("d", o ? arrowPath(g.sx, g.sy, lerp(o.ex, g.ex, e), lerp(o.ey, g.ey, e), g.side) : arrowPath(g.sx, g.sy, g.ex, g.ey, g.side));
  }
}

// while things move, arrows follow them every frame instead of jumping ahead
function trackArrows(ms, from) {
  const svg = $("arrows"), t0 = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  S.tracking = (S.tracking || 0) + 1;
  const id = S.tracking;
  const step = (now) => {
    if (S.tracking !== id || !svg.isConnected) return;
    const t = Math.min(1, (now - t0) / ms);
    updateArrows(ease(t), from);
    if (t < 1) { requestAnimationFrame(step); return; }
    S.tracking = 0;
    svg.querySelectorAll("path.draw").forEach((p) => { p.classList.remove("draw"); p.style.strokeDasharray = ""; });
  };
  step(t0);
}
if (window.ResizeObserver) new ResizeObserver(() => { if (!S.tracking) updateArrows(); }).observe($("mem"));
// the flow is drawn at its real size, so it is redrawn when its panel changes width
let flowW = 0;
if (window.ResizeObserver) new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w && w !== flowW) { flowW = w; renderFlow(); } }).observe($("flowView"));

/* ---------------- flow ---------------- */

const flowCache = new WeakMap();
const flowOf = (f) => { if (!flowCache.has(f)) flowCache.set(f, buildFlow(f)); return flowCache.get(f); };

// The flow as a calm outline of the function: one text row per statement,
// indented like the code, with guides for what an if or a loop contains.
// Only the move just made is drawn, so nothing ever crosses anything.
function renderFlow(anim = false) {
  const el = $("flowView");
  if (S.tab !== "flow") return;
  const s = snap();
  let fnItem = null;
  if (s && s.fn) fnItem = S.trace.program.items.find((it) => it.k === "func" && it.name === s.fn);
  if (!fnItem && S.live && S.live.fns.length) {
    const fns = S.live.fns;
    fnItem = fns.find((f) => S.cursorLine >= f.line && S.cursorLine <= f.endLine) || fns.find((f) => fnsOf(S.exId).includes(f.name)) || fns.find((f) => f.name !== "main") || fns[0];
  }
  if (!fnItem) { el.innerHTML = `<p class="msg">${isStatic() ? "Headers and Makefiles have no flow: they never run." : S.live && S.live.error ? "Fix the syntax error to see the flow." : "Write a function to see its flow."}</p>`; return; }
  const live = !s || !s.fn;
  const { nodes, edges } = flowOf(fnItem);
  const counts = {};
  if (!live) for (let k = 0; k <= S.pos; k++) { const n = S.trace.result.steps[k].node; if (n != null) counts[n] = (counts[n] || 0) + 1; }
  const W = Math.max(300, Math.floor(el.clientWidth || 380));
  const PITCH = 30, RH = 24, TOP = 6, GUT = 26, IND = 16, CNT = 34, BADGE = 40;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const X = (n) => GUT + n.depth * IND;
  const Y = (n) => TOP + n.row * PITCH;
  const mid = (n) => Y(n) + RH / 2;
  const H = TOP + nodes.length * PITCH;
  // loops are the conditions something jumps back to
  const loops = new Set(edges.filter((e) => byId.has(e.from) && byId.has(e.to) && byId.get(e.from).row > byId.get(e.to).row).map((e) => e.to));
  const taken = !live ? edges.find((e) => e.from === s.prevNode && e.to === s.node) : null;
  const textEnd = W - CNT - BADGE - 6;
  let svg = `<p class="msg flow-h">${esc(plainName(fnItem.name))}()<span>${live ? "follows your cursor" : "×n = times a line ran"}</span></p><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Control flow of ${esc(plainName(fnItem.name))}">
    <defs><marker id="fb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="ah-on" d="M0 0L10 5L0 10z"/></marker></defs>`;
  // indentation guides: from an if or a loop down to the last row it contains
  nodes.forEach((n, i) => {
    if (n.kind !== "cond") return;
    let j = i;
    while (j + 1 < nodes.length && nodes[j + 1].depth > n.depth) j++;
    if (j > i) svg += `<line class="guide" x1="${X(n)}" y1="${mid(n) + 7}" x2="${X(n)}" y2="${mid(nodes[j])}"/>`;
  });
  // the row the run is on, with a ring that slides from the previous one
  const act = !live && nodes.find((n) => n.id === s.node);
  if (act) {
    const f = { fn: fnItem.name, x: X(act) - 12, y: Y(act), w: W - CNT - (X(act) - 12) - 2 };
    const p = anim && S.flowFocus && S.flowFocus.fn === f.fn ? S.flowFocus : null;
    const am = (attr, from, to) => `<animate attributeName="${attr}" from="${from}" to="${to}" dur="${dur()}ms" begin="indefinite" fill="freeze" calcMode="spline" keySplines=".2 .7 .2 1" keyTimes="0;1"/>`;
    svg += `<rect class="focus${s.kind === "error" ? " alarm" : ""}" x="${f.x}" y="${f.y}" width="${f.w}" height="${RH}" rx="6">${p ? am("x", p.x, f.x) + am("y", p.y, f.y) + am("width", p.w, f.w) : ""}</rect>`;
    S.flowFocus = f;
  }
  // the move just made, when it is more than going down one row: a single curve in the left gutter
  let tokenPath = null;
  if (taken) {
    const a = byId.get(taken.from), b = byId.get(taken.to);
    if (a && b && b.row !== a.row + 1) {
      const lane = Math.max(5, Math.min(X(a), X(b)) - 14), r = 6;
      const y1 = mid(a), y2 = mid(b), dir = y2 > y1 ? 1 : -1;
      tokenPath = `M ${X(a) - 6} ${y1} H ${lane + r} Q ${lane} ${y1} ${lane} ${y1 + r * dir} V ${y2 - r * dir} Q ${lane} ${y2} ${lane + r} ${y2} H ${X(b) - 8}`;
      svg += `<path class="edge taken" d="${tokenPath}" marker-end="url(#fb)"/>`;
    }
  }
  for (const n of nodes) {
    const isLoop = loops.has(n.id);
    let cls = "row " + n.kind + (isLoop ? " loop" : "");
    if (!live && s.node === n.id) cls += s.kind === "error" ? " alarm" : " active";
    else if (!live && !counts[n.id] && n.kind !== "end") cls += " unrun";
    const x = X(n), y = mid(n);
    let mark;
    if (n.kind === "start" || n.kind === "end") mark = `<circle class="mk" cx="${x}" cy="${y}" r="4.5"/>`;
    else if (n.kind === "cond") mark = isLoop ? `<text class="mk-glyph" x="${x}" y="${y + 4.5}" text-anchor="middle">↻</text>` : `<rect class="mk" x="${x - 4}" y="${y - 4}" width="8" height="8" transform="rotate(45 ${x} ${y})"/>`;
    else if (n.kind === "ret") mark = `<circle class="mk ret" cx="${x}" cy="${y}" r="4"/>`;
    else if (n.kind === "jump") mark = `<text class="mk-glyph" x="${x}" y="${y + 4}" text-anchor="middle">↪</text>`;
    else mark = `<circle class="mk" cx="${x}" cy="${y}" r="2.6"/>`;
    const room = Math.max(4, Math.floor((textEnd - x - 12) / 7.2));
    const text = n.label.length > room ? n.label.slice(0, room - 1) + "…" : n.label;
    svg += `<g class="${cls}"><title>${esc(n.label)} (line ${n.line})</title>${mark}<text class="lbl" x="${x + 12}" y="${y + 4}">${esc(text)}</text>`;
    if (counts[n.id]) svg += `<text class="cnt" x="${W - 6}" y="${y + 4}" text-anchor="end">×${counts[n.id]}</text>`;
    svg += "</g>";
  }
  // what the condition just decided, written next to it
  if (taken && (taken.label === "true" || taken.label === "false")) {
    const a = byId.get(taken.from);
    if (a) svg += `<text class="badge ${taken.label}" x="${W - CNT - 4}" y="${mid(a) + 4}" text-anchor="end">${taken.label === "true" ? "yes" : "no"}</text>`;
  }
  if (tokenPath && anim) svg += `<circle class="token" r="4"><animateMotion dur="${dur()}ms" begin="indefinite" fill="freeze" path="${tokenPath}"/></circle>`;
  el.innerHTML = svg + "</svg>";
  for (const am of el.querySelectorAll("animate, animateMotion")) if (am.beginElement) try { am.beginElement(); } catch { /* SMIL unsupported */ }
}

/* ---------------- exercise card, steps, hints ---------------- */

// the project on screen: the simulator belongs to push_swap
const packNow = () => (S.mode === "ps" ? "push_swap" : packOf(S.exId));

function renderRail() {
  const nav = $("railNav"), rail = $("rail");
  nav.hidden = S.mode !== "ex" && S.mode !== "ps";
  if (nav.hidden) return;
  const pack = packNow();
  $("packs").innerHTML = Object.entries(PACKS).map(([id, p]) => {
    const done = p.order.filter((n) => S.status[n] === "pass").length;
    return `<button role="tab" data-pack="${id}" aria-selected="${id === pack}">${esc(p.title)} <span class="pk-count">${done}/${p.order.length}</span></button>`;
  }).join("");
  // push_swap also has its simulator, first in the strip
  let h = pack === "push_swap" ? `<button class="sim-item" data-sim aria-current="${S.mode === "ps"}" title="Watch the strategies sort, and run your own push_swap">▶ Simulator</button>` : "";
  let part = null;
  PACKS[pack].order.forEach((n, i) => {
    const p = partOf(n);
    // section labels double as jump targets
    if (p !== part) { part = p; h += `<button class="part" data-jump="${esc(String(p))}">${PARTS[p]}</button>`; }
    const st = S.status[n];
    const label = kindOf(n) === "c" && pack === "libft" ? n.replace(/^ft_/, "") : fileOf(n);
    h += `<button data-ex="${esc(n)}" data-part="${esc(String(p))}" data-kind="${kindOf(n)}" aria-current="${S.mode === "ex" && n === S.exId}"><span class="pip ${st || ""}${S.assisted[n] ? " assisted" : ""}">${st === "pass" ? "✓" : st === "fail" ? "!" : i + 1}</span>${esc(label)}</button>`;
  });
  rail.innerHTML = h;
  filterRail();
  const cur = rail.querySelector('[aria-current="true"]');
  if (cur) cur.scrollIntoView({ block: "nearest", inline: "center" });
  railEdges();
}

// show which way the exercise strip can scroll
function railEdges() {
  const r = $("rail"), t = $("railTrack");
  const left = r.scrollLeft > 4, right = r.scrollLeft + r.clientWidth < r.scrollWidth - 4;
  t.classList.toggle("more-left", left);
  t.classList.toggle("more-right", right);
  $("railLeft").hidden = !left;
  $("railRight").hidden = !right;
}

function filterRail() {
  const q = $("exSearch").value.trim().toLowerCase().replace(/^ft_/, "");
  const rail = $("rail");
  for (const b of rail.querySelectorAll("[data-ex]")) b.hidden = !!q && !b.dataset.ex.toLowerCase().includes(q);
  for (const p of rail.querySelectorAll("[data-jump]")) p.hidden = !!q && !rail.querySelector(`[data-ex][data-part="${p.dataset.jump}"]:not([hidden])`);
  railEdges();
}

$("rail").addEventListener("scroll", railEdges, { passive: true });
window.addEventListener("resize", railEdges);
$("railLeft").onclick = () => $("rail").scrollBy({ left: -$("rail").clientWidth * 0.7, behavior: reduceMotion() ? "auto" : "smooth" });
$("railRight").onclick = () => $("rail").scrollBy({ left: $("rail").clientWidth * 0.7, behavior: reduceMotion() ? "auto" : "smooth" });
// search across every project: typing filters this project's rail, Enter opens the first match anywhere
$("exSearch").addEventListener("input", filterRail);
$("exSearch").addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.target.value = ""; filterRail(); }
  if (e.key !== "Enter") return;
  const q = e.target.value.trim().toLowerCase().replace(/^ft_/, "");
  const hit = q && ALL.find((n) => n.toLowerCase().replace(/^ft_/, "") === q) || ALL.find((n) => n.toLowerCase().includes(q));
  if (hit) { e.target.value = ""; openExercise(hit); }
});

/* ---------------- small screens: one view at a time ---------------- */

function setMview(v) {
  document.body.dataset.mview = v;
  for (const b of document.querySelectorAll("#mviews [data-mview]")) b.setAttribute("aria-pressed", b.dataset.mview === v);
  window.scrollTo({ top: 0 });
  if (v === "viz") requestAnimationFrame(() => { renderMemory(); renderFlow(); });
}

function renderBadge() {
  const badge = $("mbadge");
  $("mTestsLabel").textContent = S.mode === "ex" ? "Tests" : "Output";
  const res = S.mode === "ex" && S.testRes[S.exId];
  if (S.mode !== "ex") { badge.textContent = ""; badge.className = "mbadge"; return; }
  if (S.stale) { badge.textContent = "…"; badge.className = "mbadge"; return; }
  if (!res) { badge.textContent = S.live && S.live.error ? "!" : ""; badge.className = "mbadge bad"; return; }
  const tests = testsOf(S.exId), mand = tests.filter((t) => !t.bonus).length;
  const passed = tests.filter((t, k) => !t.bonus && res[k] && res[k].ok).length;
  badge.textContent = `${passed}/${mand}`;
  badge.className = "mbadge " + (S.status[S.exId] === "pass" ? "ok" : "bad");
}

function compileIssues() {
  const out = [...((S.live && S.live.file) || [])];
  const seen = new Set(out.map((x) => x.msg));
  const add = (line, msg) => { if (!seen.has(msg)) { seen.add(msg); out.push({ kind: "cc", line, msg }); } };
  // the trace knows the line, so it goes first; test runs only add what the trace did not reach
  if (S.trace) for (const w of S.trace.result.warnings) if (w.cc && (w.file === "main" || !w.file)) add(w.line, w.msg);
  if (S.mode === "ex") for (const r of S.testRes[S.exId] || []) for (const m of r.cc || []) add(null, m);
  return out.sort((x, y) => (x.line || 1e9) - (y.line || 1e9));
}

function renderDiag() {
  const issues = compileIssues();
  $("diag").innerHTML = issues.length
    ? `<ul class="issues">${issues.slice(0, 6).map((x) => `<li>${x.line ? `Line ${x.line}: ` : ""}${esc(x.msg)}</li>`).join("")}${issues.length > 6 ? `<li>and ${issues.length - 6} more</li>` : ""}</ul>`
    : "";
}

function renderExCard() {
  const card = $("exCard");
  card.hidden = S.mode !== "ex";
  if (card.hidden) return;
  const n = S.exId, ex = EX[n], kind = kindOf(n), pack = packOf(n);
  const fns = fnsOf(n);
  let checks = "";
  const issues = [];
  let norm = [];
  if (kind === "c") {
    for (const name of fns) {
      const chk = S.live && S.live.checks.find((c) => c.name === name);
      const fnItem = S.live && S.live.fns.find((f) => f.name === name);
      if (fnItem) norm = norm.concat(S.live.norm.filter((x) => x.line >= fnItem.line && x.line <= fnItem.endLine));
      if (!chk) { checks += `<span class="chip bad">${esc(name)} is missing from your code</span>`; continue; }
      if (chk.protoOk === false) issues.push(`Your prototype is <code>${esc(chk.got)}</code>; ${pack === "push_swap" ? "the project's is" : "the subject says"} <code>${esc(chk.expected)}</code>.`);
      for (const f of chk.forbidden) issues.push(`Line ${f.line} calls <code>${esc(f.name)}()</code>. Allowed in ${esc(name)}: ${specOf(name).allowed.length ? specOf(name).allowed.join(", ") : "nothing"} and your own project functions.`);
    }
    const all = fns.map((name) => S.live && S.live.checks.find((c) => c.name === name)).filter(Boolean);
    if (all.length === fns.length) {
      checks += all.every((c) => c.protoOk !== false) ? '<span class="chip ok">✓ prototype' + (fns.length > 1 ? "s" : "") + "</span>" : '<span class="chip bad">✗ prototype</span>';
      checks += all.some((c) => c.forbidden.length) ? '<span class="chip bad">✗ forbidden function</span>' : '<span class="chip ok">✓ allowed functions</span>';
      checks += norm.length ? `<span class="chip warn">${norm.length} Norm issue${norm.length > 1 ? "s" : ""}</span>` : '<span class="chip ok">✓ Norm (partial)</span>';
      const ci = compileIssues();
      if (ci.some((x) => x.kind === "cc")) checks += '<span class="chip bad">✗ cc -Werror would refuse</span>';
      if (ci.some((x) => x.kind === "subject")) checks += '<span class="chip bad">✗ subject rule</span>';
    }
  }
  const allowed = [...new Set(fns.flatMap((name) => specOf(name).allowed))];
  const protos = fns.map((name) => `<div class="proto">${syntax(specOf(name).proto)}</div>`).join("");
  const using = kind === "c" ? headerNote(n) : "";
  card.innerHTML = `<div class="panel-b">
    <div class="ex-title"><h2>${esc(fileOf(n))}</h2><span class="part-l">${esc(PARTS[partOf(n)])} · subject ${PACKS[pack].subject}</span><div class="chips">${ex.concepts.map((c) => `<span class="chip concept">${esc(c)}</span>`).join("")}</div></div>
    <p class="goal">${esc(ex.goal)}</p>
    ${kind === "c" ? `${protos}<div class="chips"><span class="chip">allowed: ${allowed.length ? allowed.join(", ") : "no external functions"}</span>${checks}</div>` : `<p class="muted small">${kind === "make" ? "Checked like an evaluation: the rules, the flags, every file compiled, no relinking. The Output panel shows what make would run." : "Checked like cc and the Norm would: the include guard, every prototype from the subject, the types the exercises use."}</p>`}
    ${using}
    ${issues.length ? `<ul class="issues">${issues.map((i) => `<li>${i}</li>`).join("")}</ul>` : ""}
    ${norm.length ? `<ul class="issues warn">${norm.slice(0, 4).map((x) => `<li>Line ${x.line}: ${esc(x.msg)}</li>`).join("")}</ul>` : ""}
    <div class="ex-actions"><button class="link" id="resetEx">${S.resetArmed ? "Click again to replace your code with the starter" : "Start over from the starter"}</button></div>
  </div>`;
}

// which header #include uses: the student's once it passes, so a broken one never blocks the others
function headerNote(n) {
  const mine = HEADERS.filter((h) => packOf(h) === packOf(n) && (!EX[h].part || EX[h].part === "files" || EX[n].headerAlias));
  const names = mine.filter((h) => S.code.includes(`"${fileOf(h)}"`) || (EX[n].headerAlias && Object.keys(EX[n].headerAlias).some((a) => S.code.includes(`"${a}"`) && EX[n].headerAlias[a] === fileOf(h))));
  if (!names.length) return "";
  return `<p class="muted small">${names.map((h) => `${esc(fileOf(h))}: ${S.status[h] === "pass" ? "yours" : "the built-in one, until yours passes its checks"}`).join(" · ")}</p>`;
}

function stepBody(b, l, present) {
  let h = "";
  if (l >= 2) h += `<p>${esc(b.pseudo)}</p>`;
  if (l === 3) h += `<pre>${esc(b.blanked.replace(/^\t/gm, ""))}</pre>`;
  if (l >= 4) h += `<pre>${esc(b.code.replace(/^\t/gm, ""))}</pre>`;
  const next = { 1: "Explain this step", 2: "Show it with blanks", 3: "Show the code" }[l];
  h += `<div class="acts">${next ? `<button class="mini" data-reveal="${b.n}">${next}</button>` : ""}${l >= 4 && present.has(b.n) ? `<button class="mini solid" data-insert="${b.n}">Put it in my code</button>` : ""}</div>`;
  return h;
}

// the first step whose placeholder is still in the code, right above the editor
function renderStepbar() {
  const el = $("stepbar");
  if (S.mode !== "ex") { el.innerHTML = ""; return; }
  const n = S.exId, { blocks } = refOf(n);
  const present = new Set(S.code.split("\n").map((l) => PLACEHOLDER_RE.exec(l)).filter(Boolean).map((m) => +m[2]));
  const b = blocks.find((x) => present.has(x.n));
  if (!b) { el.innerHTML = `<div class="stepbar done"><span class="num">✓</span><div><b>Every step is written.</b> <span class="muted">Check the tests on the right.</span></div></div>`; return; }
  const l = (S.reveal[n] || {})[b.n] || 1;
  el.innerHTML = `<div class="stepbar"><span class="num">${b.n}</span><div><div class="sb-head"><b>Next step: ${esc(b.purpose)}</b><span class="muted">${blocks.length - present.size} of ${blocks.length} done</span></div>${stepBody(b, l, present)}</div></div>`;
}

function renderBlocks() {
  const el = $("blocks");
  if (S.mode !== "ex") { el.innerHTML = ""; return; }
  const n = S.exId;
  const { blocks } = refOf(n);
  const lv = S.reveal[n] || {};
  const present = new Set(S.code.split("\n").map((l) => PLACEHOLDER_RE.exec(l)).filter(Boolean).map((m) => +m[2]));
  const written = blocks.filter((b) => !present.has(b.n)).length;
  let h = `<details class="allsteps"${S.stepsOpen ? " open" : ""}><summary class="steps-h"><h3>All steps</h3><span>${written} of ${blocks.length} placeholders replaced</span></summary><ol class="steps">`;
  for (const b of blocks) {
    const l = lv[b.n] || 1;
    const isWritten = !present.has(b.n);
    h += `<li class="step${isWritten ? " written" : ""}"><span class="num">${isWritten ? "✓" : b.n}</span><div><b>${esc(b.purpose)}</b><span class="status">${isWritten ? "placeholder replaced" : ""}</span>`;
    h += stepBody(b, l, present) + "</div></li>";
  }
  el.innerHTML = h + "</ol></details>";
  el.querySelector("details").addEventListener("toggle", (e) => { S.stepsOpen = e.target.open; });
}

function renderStuck() {
  const el = $("stuck");
  if (S.mode !== "ex") { el.innerHTML = ""; return; }
  const n = S.exId, lv = S.hintLv[n] || 0, hints = EX[n].hints;
  let h = '<div class="stuck">';
  if (lv >= 1) h += `<div class="rung"><span class="lv">Question</span>${esc(hints[0])}</div>`;
  if (lv >= 2) h += `<div class="rung"><span class="lv">Concept</span>${esc(hints[1])}</div>`;
  if (lv < 2) h += `<button class="link hint-link" id="hintBtn">${lv === 0 ? "Stuck on the whole idea? Ask me a question" : "Explain the idea"}</button>`;
  el.innerHTML = h + "</div>";
}

// the garbage values a missing return produces read better as words
const tidy = (m) => plainName(m).replace(/-1094795586|3200171710/g, "garbage").replace(/0xdeadbeef/g, "a garbage pointer");

function headline(n, r) {
  const left = S.code.split("\n").filter((l) => PLACEHOLDER_RE.test(l)).length;
  const total = refOf(n).blocks.length;
  if (left === total) return `Not written yet: replace ${total > 1 ? `the ${total} ▢ steps` : "the ▢ step"} in your code with your own lines.`;
  if (r.error) return tidy(r.error);
  if (r.warns && r.warns.some((w) => /without a return/.test(w))) return `${n}() reaches its closing } without returning a value. Add a return.`;
  if (r.warns && r.warns.some((w) => /never given a value/.test(w))) return `${n}() returns a variable it never set.`;
  const failed = r.failed || r.msgs;
  const first = tidy(failed[0] || r.msgs[0] || "This test failed.");
  if (left) return `${left} step${left > 1 ? "s" : ""} still to write. First failing check: ${first}`;
  return failed.length > 1 ? `${failed.length} checks failed. First: ${first}` : first;
}

function renderTests() {
  const panel = $("testsPanel");
  panel.hidden = S.mode !== "ex";
  if (panel.hidden) return;
  panel.classList.toggle("stale", !!S.stale);
  const n = S.exId, tests = testsOf(n), res = S.testRes[n];
  const sel = Math.min(S.selTest[n] || 0, tests.length - 1);
  const mand = tests.filter((t) => !t.bonus).length;
  $("testsHint").textContent = S.stale ? "outdated: runs again when you pause" : res ? `${tests.filter((t, k) => !t.bonus && res[k] && res[k].ok).length} of ${mand} pass` : S.live && S.live.error ? "fix the syntax error to run them" : "";
  let h = '<div class="tchips">' + tests.map((t, k) => {
    const r = res && res[k];
    return `<button class="tchip${t.bonus ? " bonus" : ""}" data-test="${k}" aria-pressed="${k === sel}"><span class="r ${r ? (r.ok ? "ok" : "bad") : "idle"}">${r ? (r.ok ? "✓" : "✗") : "·"}</span>${esc(t.name.replace(/^bonus: /, ""))}${t.bonus ? '<span class="bonus-tag">bonus</span>' : ""}${t.group === "tester" ? '<span class="bonus-tag tester" title="A check in the spirit of the community testers (Tripouille and others)">tester</span>' : ""}</button>`;
  }).join("") + "</div>";
  const r = res && res[sel];
  if (!res && S.live && S.live.error && !isStatic()) h += `<div class="tdetail"><p class="headline bad">Your code does not compile (line ${S.live.error.line}), so no test can run.</p></div>`;
  else if (r && !r.ok) {
    h += `<div class="tdetail"><p class="headline bad">${esc(headline(n, r))}</p>`;
    h += `<details><summary>Details (${r.msgs.length})</summary>${r.msgs.map((m) => `<small>${esc(tidy(m))}</small>`).join("")}</details>`;
    h += isStatic() ? "</div>" : `<button class="link only-mobile" data-mview="viz">Watch this test run</button></div>`;
  } else if (r) h += isStatic() ? `<div class="tdetail"><span class="watch">This check passes.</span></div>` : `<div class="tdetail"><span class="watch">This test passes. The memory view shows it running your code.</span><button class="link only-mobile" data-mview="viz">Watch it run</button></div>`;
  if (res && !S.stale && mandatoryOk(n, res) && S.blockers && S.blockers.length) {
    h += `<div class="allpass"><div class="banner warn">The tests pass, but the exercise is not complete yet: ${S.blockers.map(esc).join("; ")}.</div></div>`;
  } else if (res && !S.stale && mandatoryOk(n, res)) {
    const order = PACKS[packOf(n)].order;
    const next = order[order.indexOf(n) + 1];
    const bonus = tests.filter((t) => t.bonus);
    const bonusNote = bonus.length ? (bonus.every((t) => res[tests.indexOf(t)].ok) ? " Bonus too!" : " The bonus tests are optional.") : "";
    h += `<div class="allpass"><span class="banner ok">Exercise complete: tests pass and the checks are clean${S.assisted[n] ? " (with revealed code: try it again from scratch later)" : ""}.${bonusNote}</span>${next ? `<button class="btn" data-ex="${esc(next)}">Next: ${esc(fileOf(next))}</button>` : ""}</div>`;
  }
  $("tests").innerHTML = h;
}

/* ---------------- controls and wiring ---------------- */

function renderControls() {
  const n = S.trace ? S.trace.result.steps.length : 0;
  const scrub = $("scrub");
  scrub.max = Math.max(0, n - 1); scrub.value = S.pos; scrub.disabled = !n;
  $("count").textContent = n ? `step ${S.pos + 1} of ${n}` : "not running";
  for (const id of ["bFirst", "bPrev", "bPlay", "bNext", "bLast"]) $(id).disabled = !n;
}

function renderOut() {
  if (S.mode === "ex" && kindOf(S.exId) === "make") { $("out").textContent = makeDryRun(S.exId, S.code); return; }
  const s = snap();
  const err = S.trace && S.pos === S.trace.result.steps.length - 1 ? S.trace.result.stderr : "";
  $("out").textContent = (s ? s.stdout : "") + (err ? `${s && s.stdout ? "\n" : ""}[stderr] ${err}` : "");
}

function renderStep(scroll = true, anim = false) {
  renderControls(); renderEditor(anim); renderCtx(); renderNarr(); renderMemory(anim); renderFlow(anim); renderOut();
  const s = snap();
  $("viewHint").textContent = s && s.file === "test" ? `test driver, line ${testLine(S.trace.a, s.line)}` : "";
  if (scroll && s && s.file === "main" && s.line && document.activeElement !== ta) scrollToLine(s.line);
}

function renderAll() {
  document.body.dataset.mode = S.mode;
  document.body.dataset.kind = S.mode === "ex" ? kindOf(S.exId) : "c";
  $("modeEx").setAttribute("aria-selected", S.mode === "ex" || S.mode === "ps");
  $("psView").hidden = S.mode !== "ps";
  $("modeFree").setAttribute("aria-selected", S.mode === "free");
  $("modeExam").setAttribute("aria-selected", S.mode === "exam");
  $("sampleWrap").hidden = S.mode !== "free";
  $("argvWrap").hidden = S.mode !== "free";
  $("restore").hidden = S.mode !== "free" || S.restoreCode == null;
  renderRail(); renderExCard(); renderDiag(); renderStepbar(); renderBlocks(); renderStuck(); renderTests(); renderBadge(); renderStep(false);
}

// animate only a single step forward: jumps, scrubbing and stepping back stay instant
function go(p) {
  if (!S.trace) return;
  const n = S.trace.result.steps.length;
  const anim = S.animOn && !reduceMotion() && S.pos >= 0 && p === S.pos + 1 && p < n;
  S.pos = Math.max(0, Math.min(n - 1, p));
  renderStep(true, anim);
  if (S.pos === n - 1) stop();
}
function stop() { clearInterval(S.timer); S.timer = null; $("bPlay").textContent = "Play"; $("bPlay").setAttribute("aria-label", "Play"); }
function play() {
  if (S.timer) return stop();
  if (!S.trace) return;
  if (S.pos === S.trace.result.steps.length - 1) S.pos = -1;
  $("bPlay").textContent = "Pause"; $("bPlay").setAttribute("aria-label", "Pause");
  go(S.pos + 1);
  S.timer = setInterval(() => go(S.pos + 1), 700);
}

function setCode(code) {
  stop();
  ta.value = code; S.code = code; store.set(codeKey(), code);
  ta.scrollTop = 0;
  analyze(); runNow();
}

function openExercise(id) {
  stop();
  exam.leave();
  pushswap.hide();
  queueMicrotask(() => coach.switched());
  S.mode = "ex"; S.exId = id; S.resetArmed = false;
  store.set("mode", "ex"); store.set("ex", id); store.set("packEx:" + packOf(id), id);
  S.trace = null; S.cursorLine = 1; S.follow = false;
  ta.value = S.code = loadCode();
  ta.scrollTop = 0;
  fitEditor();
  analyze(); renderAll(); runNow();
}

function openFree() {
  stop();
  exam.leave();
  pushswap.hide();
  S.mode = "free"; store.set("mode", "free");
  S.trace = null; S.cursorLine = 1; S.follow = false;
  ta.value = S.code = loadCode();
  fitEditor();
  analyze(); renderAll(); runNow();
}

/* ---------------- Exam 02 ---------------- */

const exam = createExam({
  store,
  code: () => S.code,
  // the editor holds ~/rendu/<name>/<name>.c of the current subject
  load(name) {
    S.examName = name;
    ta.value = S.code = loadCode();
    ta.scrollTop = 0;
    fitEditor();
    renderEditor();
  },
  // practice only: open the file in Free code with these arguments, for the visualizer
  toFree(code, args) {
    const prev = store.get("code:free", null);
    store.set("code:free", code);
    S.freeArgv = args; store.set("argv", args); $("argv").value = args;
    openFree();
    if (prev != null && prev !== code) { S.restoreCode = prev; renderAll(); }
  },
}, $);

/* ---------------- push_swap: the simulator tab ---------------- */

const pushswap = createPushSwap($("psView"), store, {
  program: () => pushSwapProgram((id) => { const own = store.get("code:" + id, null); return own != null && S.status[id] === "pass" ? own : null; }),
  peek: (id) => { S.assisted[id] = true; store.set("assisted", S.assisted); renderRail(); },
  open: (id) => openExercise(id),
});
function openPushSwap() {
  stop();
  exam.leave();
  S.mode = "ps"; store.set("mode", "ps");
  S.trace = null;
  renderAll();
  pushswap.show();
}

function openExam() {
  stop();
  pushswap.hide();
  S.mode = "exam"; store.set("mode", "exam");
  S.trace = null; S.live = null; S.cursorLine = 1; S.follow = false;
  document.body.dataset.mview = "code";
  setLive("", "");
  renderAll();
  exam.enter();
}

$("modeEx").onclick = () => openExercise(S.exId);
$("modeFree").onclick = openFree;
$("modeExam").onclick = openExam;
$("argv").value = S.freeArgv;
$("argv").addEventListener("input", (e) => {
  S.freeArgv = e.target.value; store.set("argv", S.freeArgv);
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => { analyze(); runNow(); }, 450);
});
$("anim").checked = S.animOn;
$("anim").onchange = (e) => { S.animOn = e.target.checked; store.set("anim", S.animOn); };
function setTab(tab) {
  S.tab = tab;
  for (const [t, btn, view] of [["mem", "tabMem", "memView"], ["flow", "tabFlow", "flowView"], ["coach", "tabCoach", "coachView"]]) {
    $(btn).setAttribute("aria-selected", t === tab);
    $(view).hidden = t !== tab;
  }
  if (tab === "mem") renderMemory(); else if (tab === "flow") renderFlow(); else coach.show();
}
$("tabMem").onclick = () => setTab("mem");
$("tabFlow").onclick = () => setTab("flow");
$("tabCoach").onclick = () => setTab("coach");

/* ---------------- the coach: what it may see ---------------- */

// Only what is on the student's screen and what the run proved: never the
// reference solution, the hidden steps' code, or hints not opened yet.
function coachInfo() {
  const info = { code: S.code };
  if (S.mode === "ex") {
    const n = S.exId, pack = packOf(n), fns = fnsOf(n);
    info.where = `${PACKS[pack].title} exercise ${fileOf(n)} (subject ${PACKS[pack].subject})`;
    info.goal = EX[n].goal;
    info.prototypes = fns.map((f) => specOf(f).proto);
    if (kindOf(n) === "c") info.allowed = [...new Set(fns.flatMap((f) => specOf(f).allowed))];
    const present = new Set(S.code.split("\n").map((l) => PLACEHOLDER_RE.exec(l)).filter(Boolean).map((m) => +m[2]));
    const step = refOf(n).blocks.find((b) => present.has(b.n));
    if (step) info.step = step.purpose; // the same words the step bar shows
    const tests = testsOf(n), res = S.testRes[n], k = Math.min(S.selTest[n] || 0, tests.length - 1);
    if (res && res[k]) info.test = { name: tests[k].name, result: res[k].ok ? "passes" : isStatic() ? res[k].msgs.join(" ") : tidy(headline(n, res[k])) };
    info.issues = [...compileIssues().map((x) => (x.line ? `Line ${x.line}: ` : "") + x.msg), ...(S.blockers || [])];
  } else {
    info.where = "Free code: the student's own program";
    if (S.freeArgv) info.args = S.freeArgv;
  }
  if (S.live && S.live.error) (info.issues = info.issues || []).unshift(`Does not compile, line ${S.live.error.line}: ${S.live.error.msg}`);
  const s = snap();
  if (s) { info.narration = $("narr").innerText.trim().slice(0, 900); if (s.stdout) info.output = s.stdout.slice(-400); }
  return info;
}
const coach = createCoach({ store, info: coachInfo, key: () => (S.mode === "ex" ? S.exId : "free") }, $);

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-sim]")) { openPushSwap(); return; }
  if (e.target.closest("#psView")) return; // the simulator handles its own clicks
  const tm = e.target.closest("[data-term]");
  if (tm) { exam.run(tm.dataset.term); return; }
  const jB = e.target.closest("[data-jump]");
  if (jB) { const first = $("rail").querySelector(`[data-ex][data-part="${jB.dataset.jump}"]`); if (first) $("rail").scrollTo({ left: jB.offsetLeft - 8, behavior: reduceMotion() ? "auto" : "smooth" }); return; }
  const packB = e.target.closest("[data-pack]");
  if (packB) { const id = packB.dataset.pack; const last = store.get("packEx:" + id, null); openExercise(PACKS[id].order.includes(last) ? last : firstC(id)); return; }
  const exB = e.target.closest("[data-ex]");
  if (exB) { openExercise(exB.dataset.ex); return; }
  const tB = e.target.closest("[data-test]");
  if (tB) { S.selTest[S.exId] = +tB.dataset.test; S.follow = false; renderTests(); runNow(); return; }
  const gB = e.target.closest("[data-goto]");
  if (gB) { stop(); go(+gB.dataset.goto); return; }
  // only the view buttons: <body> carries data-mview too, as the current view
  const mB = e.target.closest("button[data-mview]");
  if (mB) { setMview(mB.dataset.mview); return; }
  const rv = e.target.closest("[data-reveal]");
  if (rv) {
    const lv = S.reveal[S.exId] || (S.reveal[S.exId] = {});
    const b = +rv.dataset.reveal;
    lv[b] = (lv[b] || 1) + 1;
    if (lv[b] >= 4) { S.assisted[S.exId] = true; store.set("assisted", S.assisted); }
    store.set("reveal", S.reveal);
    renderStepbar(); renderBlocks(); renderRail();
    return;
  }
  const ins = e.target.closest("[data-insert]");
  if (ins) {
    const b = refOf(S.exId).blocks.find((x) => x.n === +ins.dataset.insert);
    const next = insertBlock(S.code, b);
    if (next != null) { setCode(next); renderBlocks(); }
    return;
  }
  if (e.target.id === "hintBtn") { S.hintLv[S.exId] = (S.hintLv[S.exId] || 0) + 1; renderStuck(); return; }
  if (e.target.id === "resetEx") {
    if (!S.resetArmed) { S.resetArmed = true; renderExCard(); return; }
    S.resetArmed = false;
    setCode(refOf(S.exId).starter);
    renderAll();
  }
});

$("bFirst").onclick = () => { stop(); go(0); };
$("bPrev").onclick = () => { stop(); go(S.pos - 1); };
$("bNext").onclick = () => { stop(); go(S.pos + 1); };
$("bLast").onclick = () => { stop(); go(1e9); };
$("bPlay").onclick = play;
$("scrub").oninput = (e) => { stop(); go(+e.target.value); };
document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
  if (e.key === "ArrowRight") { stop(); go(S.pos + 1); }
  else if (e.key === "ArrowLeft") { stop(); go(S.pos - 1); }
});

const sampleSel = $("sample");
sampleSel.innerHTML = `<option value="">Load an example…</option>` + SAMPLES.map((s) => `<option value="${s.id}">${esc(s.label)}</option>`).join("");
sampleSel.onchange = () => {
  const s = SAMPLES.find((x) => x.id === sampleSel.value);
  sampleSel.value = "";
  if (!s) return;
  S.restoreCode = S.code;
  setCode(s.code);
  renderAll();
};
$("restore").onclick = () => {
  if (S.restoreCode == null) return;
  setCode(S.restoreCode);
  S.restoreCode = null;
  renderAll();
};

/* ---------------- loading a whole project folder ---------------- */

// the built-in versions of the functions a file calls, so each file is judged on its own
const builtinLib = (owner) => (fn) => { const ex = exOfFn(fn); return !ex || ex === owner || !linkable(fn, packOf(owner)) ? null : { code: refOf(ex).full, from: "built-in", unit: ex }; };

function runJobsInWorker(assembled, ms) {
  return new Promise((resolve) => {
    let w;
    try { w = new Worker(new URL("./worker.js", import.meta.url), { type: "module" }); } catch { resolve(null); return; }
    const timer = setTimeout(() => { w.terminate(); resolve(null); }, ms);
    w.onmessage = (ev) => { clearTimeout(timer); w.terminate(); resolve(ev.data.tests); };
    w.onerror = () => { clearTimeout(timer); w.terminate(); resolve(null); };
    w.postMessage({ id: "project", tests: assembled });
  });
}

const dlg = () => $("importDlg");
$("importIn").addEventListener("change", async (e) => {
  const list = [...e.target.files].filter((f) => wanted(f.name) && f.size <= MAX_FILE);
  e.target.value = "";
  const files = await Promise.all(list.map(async (f) => ({ path: f.webkitRelativePath || f.name, name: f.name, text: await f.text() })));
  showImportPlan(planImport(files));
});

function showImportPlan(plan) {
  const d = dlg();
  S.importPlan = plan;
  if (plan.whole) { showFolderPlan(plan); return; }
  if (plan.error) {
    d.innerHTML = `<h2>Load a project folder</h2><p class="bad">${esc(plan.error)}</p><div class="dlg-acts"><button class="btn" data-dlg="close">Close</button></div>`;
    d.showModal();
    return;
  }
  const mine = (m) => { const c = store.get("code:" + m.id, null); return c != null && c !== refOf(m.id).starter && c !== m.code; };
  const replaced = plan.matches.filter(mine);
  d.innerHTML = `<h2>Load your ${esc(PACKS[plan.pack].title)} project</h2>
    <p>${plan.matches.length} file${plan.matches.length === 1 ? "" : "s"} match exercises here.${replaced.length ? ` <b>${replaced.length}</b> will replace code you saved in this browser; you can undo the import.` : ""} Everything stays in your browser.</p>
    <details><summary>Files to import</summary><ul class="dlg-list">${plan.matches.map((m) => `<li><code>${esc(m.path)}</code>${mine(m) ? ' <span class="warn">replaces your saved code</span>' : ""}</li>`).join("")}</ul></details>
    ${plan.missing.length ? `<p class="muted small">Not in the folder: ${plan.missing.map(esc).join(", ")}.</p>` : ""}
    ${plan.ignored.length ? `<details><summary>${plan.ignored.length} file${plan.ignored.length === 1 ? "" : "s"} left out</summary><ul class="dlg-list">${plan.ignored.map((x) => `<li><code>${esc(x.path)}</code> <span class="muted">${esc(x.why)}</span></li>`).join("")}</ul></details>` : ""}
    <div class="dlg-acts"><button class="btn" data-dlg="import">Import and run the tester</button><button class="btn ghost" data-dlg="close">Cancel</button></div>`;
  d.showModal();
}

// push_swap: the whole program, whatever its files are called
function showFolderPlan(plan) {
  const d = dlg(), w = plan.whole;
  const why = (f) => (/bonus|checker/i.test(f.rel) ? "the bonus, or another program with its own main" : "not used by the program");
  d.innerHTML = `<h2>Test your push_swap</h2>
    ${w.error ? `<p class="bad">${esc(w.error)}</p>` : `<p>Your program is <code>${esc(w.main.rel)}</code> and the ${w.linked.length - 1} file${w.linked.length === 2 ? "" : "s"} it uses, found the way the linker finds them. It runs here, in your browser, on the tests of the <b>main.c</b> exercise, and each file is checked for what cc, the subject and the Norm would refuse. Nothing you saved here changes.</p>
    <details><summary>Files in the program</summary><ul class="dlg-list">${w.linked.map((f) => `<li><code>${esc(f.rel)}</code></li>`).join("")}</ul></details>
    ${w.left.length ? `<details><summary>${w.left.length} .c file${w.left.length === 1 ? "" : "s"} left out</summary><ul class="dlg-list">${w.left.map((f) => `<li><code>${esc(f.rel)}</code> <span class="muted">${why(f)}</span></li>`).join("")}</ul></details>` : ""}`}
    <div class="dlg-acts">${w.error ? "" : '<button class="btn" data-dlg="whole">Test the whole program</button>'}${plan.matches.some((x) => x.file.endsWith(".c")) ? `<button class="btn ghost" data-dlg="import" title="Puts the files whose names match push_swap's exercises into those exercises (you can undo it)">Import the ${plan.matches.length} file${plan.matches.length === 1 ? "" : "s"} named like the exercises</button>` : ""}<button class="btn ghost" data-dlg="close">Cancel</button></div>`;
  d.showModal();
}

const markBtn = (id, x) => `<button class="t-mark ${x.ok ? "ok" : "ko"}${x.bonus ? " bonus" : ""}" data-tmark="${esc(id)}:${x.n}" title="${esc(x.msg)}">${x.named ? "" : x.n + "."}${x.label}</button>`;
const shortArgs = (argv) => (argv.length > 8 ? [...argv.slice(0, 6), `… (${argv.length} numbers)`] : argv).map((a) => (a === "" || /\s/.test(a) ? `"${a}"` : a)).join(" ");

// Runs push_swap's program tests on the student's own program, one at a time,
// then the Makefile and each file's checks, in the tester's OK/KO marks.
async function runFolder(link) {
  const d = dlg(), run = (S.testerRun = (S.testerRun || 0) + 1);
  S.testerMarks = {};
  S.lastFolder = link;
  d.innerHTML = `<div class="tester">
    <div class="tester-h"><b>push_swap: your whole program</b><span>run here in your browser</span><button class="btn ghost" data-dlg="stop" id="testerStop">Stop</button></div>
    <div class="tester-out" id="testerOut" aria-live="polite"></div>
    <p class="muted small">Click a mark for its message. NORM is this app's partial Norm check, shown but not counted: confirm with norminette, cc -Wall -Wextra -Werror and the real checker.</p>
    <div class="dlg-acts" id="testerActs"><button class="btn ghost" data-dlg="close">Close</button></div></div>`;
  if (!d.open) d.showModal();
  const out = $("testerOut");
  const line = (label) => {
    const el = document.createElement("div");
    el.className = "t-line";
    el.innerHTML = `<span class="t-name">${esc(label)}</span><span class="t-marks"><span class="t-wait">running…</span></span>`;
    out.appendChild(el);
    out.scrollTop = out.scrollHeight;
    return el;
  };
  const show = (el, id, m, busy = false) => {
    S.testerMarks[id] = m;
    el.querySelector(".t-marks").innerHTML = m.map((x) => markBtn(id, x)).join("") + (busy ? '<span class="t-wait">running…</span>' : "");
    if (busy) return null;
    const ok = m.every((x) => x.ok || x.bonus);
    el.classList.add(ok ? "ok" : "ko");
    return ok;
  };
  const checks = folderChecks(link);
  let ok = 0, ko = 0;
  const tally = (v) => (v ? ok++ : ko++);
  // the program, on the main.c exercise's tests
  const prog = line("./push_swap"), m = [], counts = [];
  if (checks.compile || link.missing.length) {
    const msg = checks.compile ? `It does not compile here: ${checks.compile}` : link.missing.map((x) => `${x.name}() is called on line ${x.line} of ${x.where}, but no .c file in the folder defines it.`).join(" ");
    m.push({ n: 1, label: "CC.KO", named: true, ok: false, msg, noOpen: true });
  } else {
    for (const t of testsOf("ps:main")) {
      if (S.testerRun !== run) return;
      const raw = await runJobsInWorker([folderJob(link, t)], 90000);
      if (S.testerRun !== run) return;
      const r = raw && raw[0] ? finishResult(t, raw[0]) : null;
      const label = !r ? "TIMEOUT" : r.ok ? "OK" : r.error ? (/^Stopped after/.test(r.error) ? "TIMEOUT" : "CRASH") : r.leaked ? "LEAKS.KO" : "KO";
      const why = !r ? ": it ran for too long here." : r.ok ? (r.ops != null ? `: ${r.ops} operations.` : ".") : `: ${r.msgs.map((x) => relocate(link, x)).join(" ")}`;
      if (r && r.ok && r.ops != null && /random/.test(t.name)) counts.push(`${t.argv.length} random numbers: ${r.ops.toLocaleString("en")} operations (${grade(t.argv.length, r.ops)})`);
      m.push({ n: m.length + 1, label, ok: !!(r && r.ok), msg: `${t.name}. $ ./push_swap ${shortArgs(t.argv)}${why}`, noOpen: true });
      show(prog, "folder:program", m, true);
    }
  }
  tally(show(prog, "folder:program", m));
  // the Makefile, with the student's own layout
  const make = checks.make.map((x, k) => ({ n: k + 1, label: x.ok ? "OK" : "KO", ok: x.ok, msg: x.ok ? `${x.name}.` : `${x.name}: ${x.msgs.join(" ")}`, noOpen: true }));
  tally(show(line(link.makefile ? link.makefile.path.slice(link.root.length) : "Makefile"), "folder:Makefile", make));
  // each file of the program
  const said = (list, none) => (list.length ? list.slice(0, 6).map((x) => `Line ${x.line}: ${x.msg}`).join(" ") + (list.length > 6 ? ` And ${list.length - 6} more.` : "") : none);
  for (const f of checks.files) {
    tally(show(line(f.path), "folder:" + f.path, [
      { label: f.cc.length ? "CC.KO" : "CC.OK", ok: !f.cc.length, msg: said(f.cc, "Nothing that cc -Wall -Wextra -Werror refuses, as far as these checks see.") },
      { label: f.rules.length ? "RULES.KO" : "RULES.OK", ok: !f.rules.length, msg: said(f.rules, "No global variables, and only the allowed functions.") },
      { label: f.norm.length ? "NORM.KO" : "NORM.OK", ok: !f.norm.length, bonus: true, msg: said(f.norm, "The partial Norm check passes.") },
    ].map((x, k) => ({ ...x, n: k + 1, named: true, noOpen: true }))));
  }
  if (S.testerRun !== run) return;
  S.testerRun++;
  $("testerStop").remove();
  const sum = document.createElement("div");
  sum.className = "t-sum " + (ko ? "ko" : "ok");
  sum.textContent = `${ok} of ${ok + ko} lines OK.${counts.length ? " " + counts.join(" · ") + "." : ""}`;
  out.appendChild(sum);
  out.scrollTop = out.scrollHeight;
  $("testerActs").insertAdjacentHTML("afterbegin", '<button class="btn" data-dlg="folderAgain">Run again</button>');
}

function doImport() {
  const plan = S.importPlan;
  const backup = {}, byId = new Map(plan.matches.map((m) => [m.id, m]));
  for (const m of plan.matches) { backup[m.id] = store.get("code:" + m.id, null); store.set("code:" + m.id, m.code); }
  store.set("import:backup", backup);
  verifyProgress();
  if (S.mode === "ex" && backup[S.exId] !== undefined) openExercise(S.exId);
  runTester(plan.pack, (id) => (byId.has(id) ? byId.get(id).code : undefined), { undo: true });
}

/* ---------------- the tester: a whole project, OK/KO ---------------- */

// Runs every file of a project one after the other and prints one line per
// file, like a community tester: numbered checks, OK or KO, as they finish.
// codeOf(id): the code to test, null if not written, undefined if not in the folder.
async function runTester(pack, codeOf, { undo = false } = {}) {
  const d = dlg(), run = (S.testerRun = (S.testerRun || 0) + 1);
  S.testerMarks = {};
  d.innerHTML = `<div class="tester">
    <div class="tester-h"><b>${esc(PACKS[pack].title)} tester</b><span>your code, run here in your browser</span><button class="btn ghost" data-dlg="stop" id="testerStop">Stop</button></div>
    <div class="tester-out" id="testerOut" aria-live="polite"></div>
    <p class="muted small">MOK/MKO: malloc asked for the exact size or not. Click a mark for its message. Each file is tested on its own, with the built-in versions of the functions it calls.</p>
    <div class="dlg-acts" id="testerActs"><button class="btn ghost" data-dlg="close">Close</button>${undo ? '<button class="btn ghost" data-dlg="undo">Undo the import</button>' : ""}</div></div>`;
  if (!d.open) d.showModal();
  const out = $("testerOut"), headerOk = {};
  const header = (h) => { const c = codeOf(h); return c != null && headerOk[h] ? c : refOf(h).full; };
  let ok = 0, ko = 0, skipped = 0;
  for (const id of PACKS[pack].order) {
    if (S.testerRun !== run) return;
    const line = document.createElement("div");
    line.className = "t-line";
    line.innerHTML = `<button class="t-name" data-topen="${esc(id)}">${esc(fileOf(id))}</button><span class="t-marks"><span class="t-wait">running…</span></span>`;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
    const code = codeOf(id), tests = testsOf(id);
    if (code == null || code === refOf(id).starter) {
      line.querySelector(".t-marks").innerHTML = `<span class="t-wait">${code === undefined ? "not in the folder" : "not written yet"}</span>`;
      skipped++;
      continue;
    }
    let results, files;
    if (kindOf(id) !== "c") {
      results = tests.map((t) => t.run(code));
      if (kindOf(id) === "header") headerOk[id] = mandatoryOk(id, results);
    } else {
      files = filesFor(id, header);
      const raw = await runJobsInWorker(tests.map((t) => jobFor(t, code, builtinLib(id), files)), 60000);
      results = raw ? raw.map((r, k) => finishResult(tests[k], r)) : tests.map(() => null);
    }
    if (S.testerRun !== run) return;
    const m = marks(tests, results);
    // what the moulinette's compilation and the subject would refuse, after the checks
    const rules = kindOf(id) === "c" && results.every(Boolean) ? blockersFor(id, code, results, files) : [];
    if (rules.length) m.push({ n: m.length + 1, label: "RULES.KO", ok: false, msg: rules.join("; "), test: 0 });
    S.testerMarks[id] = m;
    const verdict = fileVerdict(tests, m);
    if (verdict === "OK") ok++; else ko++;
    line.classList.add(verdict === "OK" ? "ok" : "ko");
    line.querySelector(".t-marks").innerHTML = m.map((x) => markBtn(id, x)).join("");
  }
  if (S.testerRun !== run) return;
  S.testerRun++;
  $("testerStop").remove();
  const sum = document.createElement("div");
  sum.className = "t-sum " + (ko ? "ko" : "ok");
  sum.textContent = ok + ko ? `${ok} of ${ok + ko} files OK${skipped ? `, ${skipped} not tested` : ""}.` : "Nothing to test yet: write some exercises, or load your project folder.";
  out.appendChild(sum);
  out.scrollTop = out.scrollHeight;
  $("testerActs").insertAdjacentHTML("afterbegin", `<button class="btn" data-dlg="again" data-pack="${esc(pack)}">Run again</button>`);
}

function undoImport() {
  const backup = store.get("import:backup", null);
  if (backup) for (const [id, code] of Object.entries(backup)) { if (code == null) store.del("code:" + id); else store.set("code:" + id, code); }
  store.del("import:backup");
  dlg().close();
  verifyProgress();
  if (S.mode === "ex") openExercise(S.exId);
}

const savedCode = (id) => store.get("code:" + id, null);
$("testerBtn").addEventListener("click", () => runTester(packNow(), savedCode));
$("importDlg").addEventListener("close", () => { S.testerRun = (S.testerRun || 0) + 1; });
$("importDlg").addEventListener("click", (e) => {
  e.stopPropagation(); // its buttons carry data-pack and data-ex-like attributes of their own
  const b = e.target.closest("[data-dlg]");
  if (b) {
    const what = b.dataset.dlg;
    if (what === "close") dlg().close();
    else if (what === "import") doImport();
    else if (what === "undo") undoImport();
    else if (what === "stop") { S.testerRun++; b.remove(); }
    else if (what === "again") runTester(b.dataset.pack, savedCode);
    else if (what === "whole") runFolder(S.importPlan.whole);
    else if (what === "folderAgain") runFolder(S.lastFolder);
    return;
  }
  const mk = e.target.closest("[data-tmark]");
  if (mk) {
    const [id, n] = mk.dataset.tmark.split(/:(?=\d+$)/);
    const x = (S.testerMarks[id] || []).find((y) => y.n === +n);
    const line = mk.closest(".t-line");
    line.querySelector(".t-detail")?.remove();
    if (x) line.insertAdjacentHTML("beforeend", `<div class="t-detail ${x.ok ? "ok" : "ko"}"><b>${x.named ? "" : x.n + "."}${esc(x.label)}</b> ${esc(x.msg || "")}${x.noOpen ? "" : ` <button class="link" data-topen="${esc(id)}" data-ttest="${x.test}">Open this test</button>`}</div>`);
    return;
  }
  const o = e.target.closest("[data-topen]");
  if (o) { dlg().close(); if (o.dataset.ttest) S.selTest[o.dataset.topen] = +o.dataset.ttest; openExercise(o.dataset.topen); }
});

/* ---------------- progress you cannot fake ---------------- */

// Pass marks live in this browser's storage, where anyone can edit them, so
// on load every saved file is re-run against its tests and the marks are
// rebuilt from the results. Linked functions use the built-in versions here.
function verifyProgress() {
  const names = ALL.filter((n) => { const c = store.get("code:" + n, null); return c != null && c !== refOf(n).starter && c.length <= MAX_CODE; });
  const status = {};
  // headers and Makefiles first: the C files are checked with the headers that pass
  for (const n of names.filter((x) => kindOf(x) !== "c")) status[n] = mandatoryOk(n, testsOf(n).map((t) => t.run(store.get("code:" + n, "")))) ? "pass" : "fail";
  const header = (h) => { const own = store.get("code:" + h, null); return own != null && status[h] === "pass" ? own : refOf(h).full; };
  // linked files use the built-in versions here
  const builtin = (owner) => (fn) => { const ex = exOfFn(fn); return !ex || ex === owner || !linkable(fn, packOf(owner)) ? null : { code: refOf(ex).full, from: "built-in", unit: ex }; };
  const jobs = [];
  for (const n of names.filter((x) => kindOf(x) === "c")) {
    const code = store.get("code:" + n, ""), files = filesFor(n, header);
    for (const t of testsOf(n)) if (!t.bonus) jobs.push({ n, t, files, a: jobFor(t, code, builtin(n), files) });
  }
  const done = (raw) => {
    const results = raw.map((r, k) => finishResult(jobs[k].t, r));
    const byEx = {}, files = {};
    jobs.forEach((j, k) => { (byEx[j.n] = byEx[j.n] || []).push(results[k]); files[j.n] = j.files; status[j.n] = status[j.n] === "fail" || !results[k].ok ? "fail" : "pass"; });
    for (const n of Object.keys(byEx)) if (status[n] === "pass" && blockersFor(n, store.get("code:" + n, ""), byEx[n], files[n]).length) status[n] = "fail";
    S.status = status;
    store.set("status", status);
    renderRail();
  };
  if (!jobs.length) { done([]); return; }
  try {
    const w = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
    const timer = setTimeout(() => w.terminate(), 60000);
    w.onmessage = (ev) => { clearTimeout(timer); w.terminate(); done(ev.data.tests); };
    w.onerror = () => { clearTimeout(timer); w.terminate(); };
    w.postMessage({ id: "verify", tests: jobs.map((j) => j.a) });
  } catch { /* no worker: keep the stored marks until the next run */ }
}

/* ---------------- boot ---------------- */

document.body.dataset.mview = "code";
// a one-time pointer to the tour for first visits
if (!store.get("tourSeen", false)) {
  $("tourbar").hidden = false;
  const seen = () => { store.set("tourSeen", true); $("tourbar").hidden = true; };
  $("tourGo").addEventListener("click", seen);
  $("tourNo").addEventListener("click", seen);
}
if (S.mode === "ex") openExercise(S.exId); else if (S.mode === "exam") openExam(); else if (S.mode === "ps") openPushSwap(); else openFree();
setTimeout(verifyProgress, 1200);

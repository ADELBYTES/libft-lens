// The Exam 02 mode: a small terminal in the spirit of 42_examshell (practice
// by level, or a real exam through levels 1 to 4 against the clock) next to
// the editor, which holds ~/rendu/<subject>/<subject>.c. Grading compares the
// student's program with the reference, case by case (see grader.js).

import { EXAM02, EXAM_LEVELS, shellWords } from "./exam02.js";
import { EXAM_TIPS } from "./exam02tips.js";
import { EXAM02_ES } from "./exam02es.js";
import { gradeJobs, gradeResult, expectedFile } from "./grader.js";
import { assemble, compile } from "./program.js";
import { fileCheck } from "./checks.js";

const EXAM_MS = 3 * 60 * 60 * 1000;
const RUN_MS = 8000;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pick = (list, not) => { const pool = list.filter((n) => n !== not); return pool[Math.floor(Math.random() * pool.length)] || list[0]; };
const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

// runs assembled programs off the page, with a watchdog for loops that never end
function runJobs(jobs) {
  return new Promise((resolve) => {
    let w;
    try { w = new Worker(new URL("./worker.js", import.meta.url), { type: "module" }); }
    catch { resolve(null); return; }
    const timer = setTimeout(() => { w.terminate(); resolve(null); }, RUN_MS);
    w.onmessage = (ev) => { clearTimeout(timer); w.terminate(); resolve(ev.data.tests); };
    w.onerror = () => { clearTimeout(timer); w.terminate(); resolve(null); };
    w.postMessage({ id: "exam", tests: jobs });
  });
}

// app: { store, load(name), code(), toFree(code, argvText) }
export function createExam(app, $) {
  const out = $("termOut"), input = $("termIn");
  let st = app.store.get("exam:state", null) || { mode: null };
  const save = () => app.store.set("exam:state", st);
  const history = [];
  let hpos = 0, busy = false, compiled = null, ticker = null, askedSolution = null;

  const print = (text, cls = "") => {
    const line = document.createElement("div");
    line.className = "tl " + cls;
    line.innerHTML = esc(text);
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };
  const printHtml = (html, cls = "") => { const d = document.createElement("div"); d.className = "tl " + cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const left = () => (st.mode === "exam" ? EXAM_MS - (Date.now() - st.started) : null);

  function bar() {
    const b = $("examBar");
    if (!st.mode || !st.name) { b.innerHTML = `<span class="eb-file">Exam Rank 02</span><span class="eb-meta">pick a mode in the terminal</span>`; return; }
    const t = left();
    b.innerHTML = `<span class="eb-file">~/rendu/${esc(st.name)}/${esc(expectedFile(st.name))}</span><span class="eb-meta">${st.mode === "exam" ? "Real exam" : "Practice"} · level ${st.level}${t != null ? ` · <b class="${t < 15 * 60000 ? "warn" : ""}">${clock(t)}</b>` : ""}</span><span class="eb-acts"><button class="mini" data-term="subject">Subject</button><button class="mini solid" data-term="grademe">Grade me</button></span>`;
  }

  function menu() {
    print("Exam Rank 02 practice shell", "head");
    print("  1   practice: choose a level, as many subjects as you like");
    print("  2   real exam: levels 1 to 4 in a row, 3 hours, no visualizer");
    print("Type 1 or 2. Type help for every command.", "muted");
    print("Every subject and its solution are in ~/exam02 (outside a real exam): try ls exam02, then cd and cat.", "muted");
  }

  function showSubject() {
    const e = EXAM02[st.name];
    print(`Subject: ${st.name}  (level ${st.level}, ${e.kind})`, "head");
    print(e.subject, "subject");
    const hs = Object.keys(e.headers);
    if (hs.length) print(`Given header${hs.length > 1 ? "s" : ""}: ${hs.join(", ")} (#include it; it is provided).`, "muted");
    print(`Write ~/rendu/${st.name}/${expectedFile(st.name)} in the editor, then type grademe.`, "muted");
  }

  function setSubject(level, name) {
    st.level = level;
    st.name = name;
    compiled = null;
    save();
    app.load(name);
    bar();
    showSubject();
  }

  function start(mode, level = 1) {
    st = { mode, level, name: null, started: Date.now(), passed: [], attempts: {} };
    // a real exam starts at home, where ~/exam02 is out of reach
    cwd = [];
    document.querySelector(".term-in .prompt").textContent = promptText();
    if (mode === "exam") print("The exam starts now: 3 hours, levels 1 to 4. Good luck.", "ok");
    setSubject(level, pick(EXAM_LEVELS[level - 1]));
    tick();
  }

  function tick() {
    clearInterval(ticker);
    if (st.mode !== "exam") return;
    ticker = setInterval(() => {
      bar();
      if (left() <= 0) { clearInterval(ticker); print("Time is up. The exam is over.", "bad"); finish(); }
    }, 1000);
  }

  function finish() {
    if (!st.mode) { print("Nothing to finish.", "muted"); return; }
    if (st.mode === "exam") print(`Exam finished: ${st.passed.length} of 4 levels passed, ${st.passed.length * 25} / 100.`, st.passed.length === 4 ? "ok" : "head");
    else print("Practice finished.", "muted");
    clearInterval(ticker);
    st = { mode: null };
    save();
    bar();
    menu();
  }

  async function grademe() {
    if (!st.name) { print("Choose a mode first: type 1 or 2.", "muted"); return; }
    if (st.mode === "exam" && left() <= 0) { print("Time is up.", "bad"); return; }
    const name = st.name, code = app.code();
    st.attempts[name] = (st.attempts[name] || 0) + 1;
    save();
    print(`Grading ${expectedFile(name)}…`, "muted");
    const g = gradeJobs(name, code);
    let r;
    if (g.staticFail) r = { ok: false, msg: g.staticFail };
    else {
      busy = true;
      const results = await runJobs(g.jobs);
      busy = false;
      r = results ? gradeResult(name, g, results) : { ok: false, msg: "Your program ran for too long (an endless loop?), so grading stopped." };
    }
    if (!r.ok) {
      print("✗ FAILED", "bad big");
      print(r.msg, "detail");
      print(st.mode === "exam" ? "Fix it and type grademe again: same subject, same level." : "Fix it and grade again, or type next for another subject.", "muted");
      return;
    }
    print("✓ PASSED", "ok big");
    print(r.msg, "muted");
    if (st.mode === "practice") { print(`Type next for another level ${st.level} subject, or level 1 to 4 to change level.`, "muted"); return; }
    st.passed.push(st.level);
    if (st.level === 4) { print("All four levels passed: 100 / 100.", "ok"); finish(); return; }
    print(`Level ${st.level} passed. On to level ${st.level + 1}.`, "ok");
    setSubject(st.level + 1, pick(EXAM_LEVELS[st.level]));
  }

  // cc: what the compiler would say, without running anything
  function cc(args) {
    if (!st.name) { print("No subject yet: type 1 or 2.", "muted"); return; }
    const e = EXAM02[st.name], code = app.code(), file = expectedFile(st.name);
    if (!args.some((a) => a.endsWith(".c"))) { print("cc: error: no input files", "bad"); return; }
    let program;
    try { program = compile(assemble({ code, files: e.headers })); }
    catch (err) { print(`${file}:${err.line}: error: ${err.message}`, "bad"); compiled = null; return; }
    const strict = ["-Wall", "-Wextra", "-Werror"].every((f) => args.includes(f));
    const issues = fileCheck(program, code, { pack: null }).filter((x) => x.kind === "cc");
    if (issues.length) {
      for (const x of issues.slice(0, 5)) print(`${file}:${x.line}: ${strict ? "error" : "warning"}: ${x.msg}`, strict ? "bad" : "warn");
      if (strict) { compiled = null; return; }
    }
    if (!program.items.some((it) => it.k === "func" && it.name === "main")) {
      print(e.kind === "function" ? "undefined reference to `main'. (A function exercise has no main: write one to try it, but grademe uses its own.)" : "undefined reference to `main'", "bad");
      compiled = null;
      return;
    }
    compiled = code;
    if (!strict) print("Compiled. The exam compiles with -Wall -Wextra -Werror: add them to be sure.", "muted");
  }

  async function aout(line) {
    if (compiled == null) { print("bash: ./a.out: No such file or directory (compile first: cc -Wall -Wextra -Werror " + (st.name ? expectedFile(st.name) : "file.c") + ")", "bad"); return; }
    if (compiled !== app.code()) print("(your file changed since cc: running the last compiled version)", "muted");
    const catE = /\|\s*cat\s+-e\s*$/.test(line);
    const argv = shellWords(line.replace(/^\s*\.\/a\.out/, "").replace(/\|.*$/, ""));
    if (!argv) { print("bash: unexpected end of quoted string", "bad"); return; }
    busy = true;
    const res = await runJobs([{ ...assemble({ code: compiled, files: EXAM02[st.name].headers }), argv }]);
    busy = false;
    const r = res && res[0];
    if (!r) { print("^C  (stopped: it ran for too long)", "bad"); return; }
    // the last newline ends the output; the prompt comes back on its own line anyway
    if (r.out) print((catE ? r.out.replace(/\n/g, "$\n") : r.out).replace(/\n$/, ""), "prog");
    if (r.error) print(`Your program stopped: ${r.error}`, "bad");
  }

  const HELP = [
    ["1, 2", "choose practice or the real exam"],
    ["subject", "show the subject again (also: cat subject.txt)"],
    ["ls, cd, cat, tree, pwd", "browse your rendu, the subject, and in practice ~/exam02: every subject and solution"],
    ["grademe", "grade your file against the reference"],
    ["cc -Wall -Wextra -Werror file.c", "compile-check your file"],
    ["./a.out args | cat -e", "run it with arguments"],
    ["status", "level, subject, attempts and time left"],
    ["next / level N", "another subject / another level (practice)"],
    ["tips", "hints for this subject (practice)"],
    ["solution", "the reference solution, after asking twice (practice)"],
    ["lens args", "open your file in the visualizer (practice)"],
    ["finish", "end the exam or the practice"],
    ["clear", "clear the screen"],
  ];

  async function exec(raw) {
    const line = raw.trim();
    printHtml(`<span class="prompt">${esc(promptText())}</span> ${esc(line)}`, "cmd");
    if (!line) return;
    if (busy) { print("Still running the last command…", "muted"); return; }
    const [cmd, ...rest] = shellWords(line) || [line];
    if (!st.mode && (cmd === "1" || cmd === "2")) {
      if (cmd === "2") { start("exam"); return; }
      st = { mode: "pending" };
      print("Which level? Type 1, 2, 3 or 4.", "head");
      return;
    }
    if (st.mode === "pending" && /^[1-4]$/.test(cmd)) { start("practice", +cmd); return; }
    switch (cmd) {
      case "help": for (const [c, d] of HELP) printHtml(`<b>${esc(c)}</b><span class="muted"> · ${esc(d)}</span>`); return;
      case "clear": out.innerHTML = ""; return;
      case "subject": showSubjectOr(); return;
      case "cat":
        if (!rest.length) { print("usage: cat file", "muted"); return; }
        for (const p of rest) { const n = node(p); if (n && n.file != null) print(n.file.replace(/\n$/, "") || "(empty file)", "prog"); else print(`cat: ${p}: ${n ? "Is a directory" : "No such file or directory"}`, "bad"); }
        return;
      case "grademe": case "test": await grademe(); return;
      case "status": status(); return;
      case "tips": tips(); return;
      case "solution": solution(); return;
      case "next":
        if (st.mode !== "practice") { print(st.mode === "exam" ? "In the real exam you keep your subject until it passes." : "Choose a mode first: type 1 or 2.", "muted"); return; }
        setSubject(st.level, pick(EXAM_LEVELS[st.level - 1], st.name)); return;
      case "level":
        if (st.mode !== "practice" || !/^[1-4]$/.test(rest[0] || "")) { print(st.mode === "practice" ? "Usage: level 1, 2, 3 or 4" : "Levels are chosen in practice mode.", "muted"); return; }
        setSubject(+rest[0], pick(EXAM_LEVELS[+rest[0] - 1])); return;
      case "finish": case "exit": case "quit": finish(); return;
      case "menu": if (st.mode === "exam") { print("Type finish to end the exam first.", "muted"); return; } st = { mode: null }; save(); bar(); menu(); return;
      case "cc": case "gcc": case "clang": cc(rest); return;
      case "./a.out": await aout(line); return;
      case "lens":
        if (st.mode !== "practice") { print(st.mode === "exam" ? "Not during the real exam." : "Choose practice mode first.", "muted"); return; }
        app.toFree(app.code(), line.replace(/^\s*lens\s*/, "")); return;
      case "ls": ls(rest.filter((a) => !a.startsWith("-"))[0] || "."); return;
      case "pwd": print(pwd(cwd), "prog"); return;
      case "cd": cd(rest[0] || "~"); return;
      case "tree": tree(rest[0] || "."); return;
      case "vim": case "vi": case "nano": case "emacs": case "code": print("Write in the editor: it saves as you type.", "muted"); return;
      case "git": print("No git here: grademe reads the editor directly.", "muted"); return;
      default: print(`${cmd}: command not found. Type help.`, "bad");
    }
  }

  function tips() {
    if (!st.name) { print("No subject yet: type 1 or 2.", "muted"); return; }
    if (st.mode === "exam") { print("No tips during the real exam.", "muted"); return; }
    print(`Tips for ${st.name}:`, "head");
    for (const t of EXAM_TIPS[st.name] || []) print(`• ${t}`);
  }

  // the full reference only after asking twice, and never in the real exam
  function solution() {
    if (!st.name) { print("No subject yet: type 1 or 2.", "muted"); return; }
    if (st.mode === "exam") { print("No solutions during the real exam.", "muted"); return; }
    if (askedSolution !== st.name) {
      askedSolution = st.name;
      print("This shows a complete reference solution. Try grademe and tips first: you learn more from your own attempt.", "warn");
      print("Type solution again to see it.", "muted");
      return;
    }
    print(`Reference solution for ${expectedFile(st.name)} (by alexhiguera, MIT licence):`, "head");
    print(EXAM02[st.name].solution.replace(/\n$/, ""), "prog");
  }

  // the Subjects tab: every exercise by level, with its subject, tips and reference
  function showBrowse(on) {
    $("exTabTerm").setAttribute("aria-selected", !on);
    $("exTabBrowse").setAttribute("aria-selected", on);
    $("term").hidden = on;
    $("examBrowse").hidden = !on;
    if (on) renderBrowse();
    else if (matchMedia("(pointer: fine)").matches) input.focus();
  }

  // the Subjects tab: the exercises laid out like alexhiguera's repository,
  // Level_N/<exercise>/<files>, with a viewer for the file you pick
  const levelDir = (name) => `Level_${EXAM02[name].level}`;
  const filesOf = (name) => [`${name}.c`, ...Object.keys(EXAM02[name].headers), "README.md", "spanish.md"]
    .sort((x, y) => x.localeCompare(y, undefined, { sensitivity: "base" }));
  const openDirs = new Set();
  let picked = null; // { name, file }

  function renderBrowse() {
    const box = $("examBrowse");
    if (st.mode === "exam") { box.innerHTML = `<p class="muted pad">The subjects and their solutions stay closed during the real exam. Type finish in the terminal to end it.</p>`; return; }
    if (!picked) { const name = st.name || EXAM_LEVELS[0][0]; picked = { name, file: "README.md" }; openDirs.add(levelDir(name)); openDirs.add(name); }
    const tree = EXAM_LEVELS.map((names, k) => {
      const lv = `Level_${k + 1}`, open = openDirs.has(lv);
      let h = `<li><button class="fx-dir" data-dir="${lv}" aria-expanded="${open}">${open ? "▾" : "▸"} ${lv}/ <span class="muted">${names.length}</span></button>`;
      if (open) h += `<ul>${names.map((n) => {
        const o = openDirs.has(n);
        return `<li><button class="fx-dir" data-dir="${n}" aria-expanded="${o}">${o ? "▾" : "▸"} ${n}/</button>${o ? `<ul>${filesOf(n).map((f) => `<li><button class="fx-file${picked.name === n && picked.file === f ? " on" : ""}" data-fx="${n}" data-file="${esc(f)}">${esc(f)}</button></li>`).join("")}</ul>` : ""}</li>`;
      }).join("")}</ul>`;
      return h + "</li>";
    }).join("");
    box.innerHTML = `<nav class="fx-tree" aria-label="Exam_Rank_02_42_School"><div class="fx-root">Exam_Rank_02_42_School/</div><ul>${tree}</ul></nav><div class="fx-view">${viewer()}</div>`;
  }

  function viewer() {
    const { name, file } = picked, e = EXAM02[name];
    let body;
    if (file === "README.md") body = `<h4>Subject</h4><pre class="eb-pre">${esc(e.subject)}</pre>`;
    else if (file === "spanish.md") body = `<h4>Enunciado (en español)</h4><pre class="eb-pre">${esc(EXAM02_ES[name] || "")}</pre>`;
    else if (file.endsWith(".h")) body = `<p class="muted small">Given with the subject: include it in your file.</p><pre class="eb-pre code">${esc(e.headers[file])}</pre>`;
    else body = `<p class="fx-warn">The reference solution. Try the subject on your own first: grade it, read the tips, then compare.</p><pre class="eb-pre code">${esc(e.solution)}</pre>`;
    return `<div class="fx-path">${levelDir(name)} / ${esc(name)} / <b>${esc(file)}</b></div>
      <div class="fx-tips"><div class="eb-head"><h3>${esc(name)}</h3><span class="muted">level ${e.level} · ${e.kind}</span><button class="mini solid" data-practise="${name}">Practise this one</button></div>
      <ul class="eb-tips">${(EXAM_TIPS[name] || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
      ${body}
      <p class="muted small">From <a href="https://github.com/alexhiguera/Exam_Rank_02_42_School" rel="noopener">alexhiguera/Exam_Rank_02_42_School</a> (MIT). Tips by libft Lens.</p>`;
  }

  $("exTabTerm").addEventListener("click", () => showBrowse(false));
  $("exTabBrowse").addEventListener("click", () => showBrowse(true));
  $("examBrowse").addEventListener("click", (ev) => {
    const d = ev.target.closest("[data-dir]");
    if (d) { const k = d.dataset.dir; if (openDirs.has(k)) openDirs.delete(k); else openDirs.add(k); renderBrowse(); return; }
    const f = ev.target.closest("[data-fx]");
    if (f) { picked = { name: f.dataset.fx, file: f.dataset.file }; renderBrowse(); $("examBrowse").querySelector(".fx-view").scrollTop = 0; return; }
    const p = ev.target.closest("[data-practise]");
    if (p) {
      const n = p.dataset.practise;
      if (st.mode === "exam") return;
      if (st.mode !== "practice") st = { mode: "practice", level: EXAM02[n].level, name: null, started: Date.now(), passed: [], attempts: {} };
      showBrowse(false);
      print(`Practising ${n}.`, "ok");
      setSubject(EXAM02[n].level, n);
    }
  });

  /* ---------- a small file system: ~/rendu, ~/subjects and, outside the real exam, ~/exam02 ---------- */
  // ~/exam02 is laid out like alexhiguera's repository: Level_N/<exercise>/<files>
  let cwd = [];
  const HOME = "/home/student";
  const pwd = (segs) => [HOME, ...segs].join("/");
  const promptText = () => `examshell:~${cwd.length ? "/" + cwd.join("/") : ""}>`;
  function rootDir() {
    const d = { rendu: {}, subjects: {} };
    if (st.name) {
      d.rendu[st.name] = { [expectedFile(st.name)]: app.code() };
      d.subjects[st.name] = { "subject.txt": EXAM02[st.name].subject };
    }
    if (st.mode !== "exam") {
      d.exam02 = {};
      EXAM_LEVELS.forEach((names, k) => {
        const lv = (d.exam02[`Level_${k + 1}`] = {});
        for (const n of names) lv[n] = { [`${n}.c`]: EXAM02[n].solution, ...EXAM02[n].headers, "README.md": EXAM02[n].subject, "spanish.md": EXAM02_ES[n] || "" };
      });
    }
    return d;
  }
  // a path, relative to the current folder, from ~, or from /home/student
  function resolve(path) {
    let segs = path.startsWith("/") ? null : path === "~" || path.startsWith("~/") ? [] : [...cwd];
    let rest = path.replace(/^~\/?/, "");
    if (segs === null) {
      if (!(path + "/").startsWith(HOME + "/")) return null;
      segs = [];
      rest = path.slice(HOME.length);
    }
    for (const part of rest.split("/").filter(Boolean)) {
      if (part === ".") continue;
      if (part === "..") { if (segs.length) segs.pop(); continue; }
      segs.push(part);
    }
    return segs;
  }
  // { dir: {...} } or { file: text }, or null when the path does not exist
  function node(path) {
    const segs = resolve(path);
    if (!segs) return null;
    let cur = rootDir();
    for (const s of segs) {
      if (typeof cur !== "object" || !(s in cur)) return null;
      cur = cur[s];
    }
    return typeof cur === "object" ? { dir: cur, segs } : { file: cur, segs };
  }
  const listing = (dir) => Object.keys(dir).sort((x, y) => x.localeCompare(y, undefined, { sensitivity: "base" })).map((k) => (typeof dir[k] === "object" ? `<b class="t-dir">${esc(k)}/</b>` : esc(k)));
  function ls(path) {
    const n = node(path);
    if (!n) { print(`ls: ${path}: No such file or directory`, "bad"); return; }
    if (n.file != null) { print(path, "prog"); return; }
    const items = listing(n.dir);
    printHtml(items.length ? items.join("   ") : '<span class="muted">(empty)</span>', "prog");
  }
  function cd(path) {
    const n = node(path);
    if (!n) { print(`cd: no such file or directory: ${path}`, "bad"); return; }
    if (n.file != null) { print(`cd: not a directory: ${path}`, "bad"); return; }
    cwd = n.segs;
    document.querySelector(".term-in .prompt").textContent = promptText();
  }
  function tree(path) {
    const n = node(path);
    if (!n || n.file != null) { print(`tree: ${path}: not a folder`, "bad"); return; }
    const lines = [];
    (function walk(dir, pre) {
      const keys = Object.keys(dir).sort((x, y) => x.localeCompare(y, undefined, { sensitivity: "base" }));
      keys.forEach((k, i) => {
        const last = i === keys.length - 1, isDir = typeof dir[k] === "object";
        lines.push(`${pre}${last ? "└── " : "├── "}${isDir ? `<b class="t-dir">${esc(k)}/</b>` : esc(k)}`);
        if (isDir) walk(dir[k], pre + (last ? "    " : "│   "));
      });
    })(n.dir, "");
    printHtml(esc(path === "." ? "." : path) + "\n" + lines.join("\n"), "prog");
  }

  function showSubjectOr() { if (st.name) showSubject(); else print("No subject yet: type 1 or 2.", "muted"); }
  function status() {
    if (!st.mode || !st.name) { print("No exam running.", "muted"); return; }
    print(`${st.mode === "exam" ? "Real exam" : "Practice"} · level ${st.level} · ${st.name}`, "head");
    if (st.mode === "exam") print(`Time left: ${clock(left())} · levels passed: ${st.passed.length ? st.passed.join(", ") : "none"}`);
    print(`Attempts on this subject: ${st.attempts[st.name] || 0}`, "muted");
  }

  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); const v = input.value; input.value = ""; if (v.trim()) { history.push(v); hpos = history.length; } exec(v); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); if (hpos > 0) input.value = history[--hpos]; }
    else if (ev.key === "ArrowDown") { ev.preventDefault(); hpos = Math.min(history.length, hpos + 1); input.value = history[hpos] || ""; }
  });
  $("term").addEventListener("click", (ev) => { if (!window.getSelection().toString() && ev.target.closest("#termOut, #term")) input.focus(); });

  return {
    // entering the tab: carry on where the student left off, or show the menu
    enter() {
      if (!out.childElementCount) {
        if (st.mode && st.mode !== "pending" && st.name && EXAM02[st.name]) { print(`Welcome back. ${st.mode === "exam" ? `The exam is still running: ${clock(left())} left.` : "Your practice session is still open."}`, "head"); app.load(st.name); showSubject(); tick(); }
        else { st = { mode: null }; menu(); }
      } else if (st.name) app.load(st.name);
      bar();
      // on a phone, focusing would open the keyboard over the subject
      if (matchMedia("(pointer: fine)").matches) input.focus();
    },
    run: exec, // for buttons
    leave() { clearInterval(ticker); },
  };
}

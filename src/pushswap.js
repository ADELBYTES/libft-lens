// The push_swap project tab: the authors' simulator (monorall & amrelhaj),
// moved into a module so it runs under the page's Content-Security-Policy,
// themed like the rest of the app, and extended with your own numbers, your
// own operations (paste push_swap's output), a --bench summary and bars for
// inputs too big to draw as tiles.

import { OPS, DESCRIPTIONS, apply, disorder, isSorted, STRATEGIES, adaptivePick, parseNumbers, parseOps, bench, grade, randomNumbers } from "./pushswap-core.js";

// the write-up of the reference implementation in projects/push_swap
const README = "README.md";
let readme = null;
const loadReadme = () => readme || (readme = fetch("projects/push_swap/" + README).then((r) => (r.ok ? r.text() : Promise.reject(new Error(README)))).catch((e) => { readme = null; throw e; }));
function runInWorker(job, ms) {
  return new Promise((resolve) => {
    let w;
    try { w = new Worker(new URL("./worker.js", import.meta.url), { type: "module" }); } catch { resolve(null); return; }
    const timer = setTimeout(() => { w.terminate(); resolve(null); }, ms);
    w.onmessage = (ev) => { clearTimeout(timer); w.terminate(); resolve(ev.data.tests[0]); };
    w.onerror = () => { clearTimeout(timer); w.terminate(); resolve(null); };
    w.postMessage({ id: "push_swap", tests: [job] });
  });
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TILE_MAX = 20, CP = 128;
const SCENARIOS = {
  official: { label: "Subject example: 12 operations", input: [2, 1, 3, 6, 5, 8], moves: ["sa", "pb", "pb", "pb", "ra", "rb", "rra", "rrb", "sa", "pa", "pa", "pa"] },
  optimized: { label: "A shorter answer: 7 operations", input: [2, 1, 3, 6, 5, 8], moves: ["pb", "pb", "ra", "sa", "rrr", "pa", "pa"] },
  three: { label: "Three numbers: 2 operations", input: [3, 2, 1], moves: ["sa", "rra"] },
};
const MODES = [["example", "Example"], ["simple", "Selection"], ["medium", "Chunk"], ["complex", "Radix"], ["adaptive", "Adaptive"], ["manual", "Manual"], ["yours", "Your output"], ["c", "Your push_swap"]];

// project.program() gives the C program built from the exercises; project.peek(id)
// records that a built-in solution was looked at
export function createPushSwap(root, store, project) {
  let mode = store.get("ps:mode", "example"), scenario = "official";
  let initial = [], moves = [], index = 0, timer = null, raf = null, label = "", error = "";
  let cps = [], tiles = new Map(), built = false, cErr = "", cFile = README, cBusy = false;
  const peeked = new Set();

  root.innerHTML = `
    <div class="ps-tabs" role="tablist" aria-label="Strategy">${MODES.map(([m, t]) => `<button role="tab" data-mode="${m}">${t}</button>`).join("")}</div>
    <div class="ps-inputs" id="psInputs"></div>
    <div class="ps-metrics">
      <div><small>Disorder</small><strong id="psDisorder">0%</strong></div>
      <div><small>Operations</small><strong id="psCounter">0 / 0</strong></div>
      <div><small>Checker</small><strong id="psChecker">KO</strong></div>
      <div><small>Strategy</small><strong id="psStrategy">-</strong></div>
    </div>
    <div class="ps-stage" id="psStage"><div class="ps-title a">STACK A</div><div class="ps-title b">STACK B</div><span class="ps-top-l">top ↓</span><canvas id="psCanvas" hidden></canvas></div>
    <p class="ps-note" id="psNote" aria-live="polite"></p>
    <input type="range" id="psSeek" min="0" max="0" value="0" aria-label="Operation">
    <div class="ps-controls">
      <button class="btn ghost" id="psReset">↻ Reset</button><button class="btn ghost" id="psPrev">← Back</button>
      <button class="btn" id="psPlay">▶ Animate</button><button class="btn ghost" id="psNext">Next →</button>
      <label class="sel"><span>Speed</span><select id="psSpeed"><option value="1200">Slow</option><option value="650" selected>Normal</option><option value="250">Fast</option><option value="0">Fastest</option></select></label>
    </div>
    <details class="ps-bench"><summary>Benchmark (like --bench)</summary><div id="psBench"></div></details>
    <small class="ps-h">Operation sequence</small><div class="ps-trace" id="psTrace"></div>
    <small class="ps-h">Run any operation yourself</small>
    <div class="ps-ops" id="psOps">${OPS.map((o) => `<button class="btn ghost" data-op="${o}" title="${esc(DESCRIPTIONS[o])}">${o}</button>`).join("")}</div>
    <p class="ps-small">A manual operation replaces the rest of the planned sequence.</p>
    <section class="ps-code" id="psCode" hidden>
      <small class="ps-h">--bench, on standard error</small><pre class="ps-err" id="psErr"></pre>
      <small class="ps-h">The code that runs: each file is yours once its exercise passes (✓), until then the built-in one</small>
      <div class="ps-files" id="psFiles"></div><div class="ps-peek" id="psPeek" hidden></div><pre class="ps-src" id="psSrc"></pre>
    </section>
    <footer class="ps-foot">push_swap simulator by monorall &amp; amrelhaj · subject v1.2</footer>`;
  const $ = (id) => root.querySelector("#" + id);

  function inputsHtml() {
    const nums = esc(store.get("ps:numbers", "4 67 3 87 23"));
    if (mode === "example") return `<label class="sel"><span>Scenario</span><select id="psScenario">${Object.entries(SCENARIOS).map(([k, s]) => `<option value="${k}"${k === scenario ? " selected" : ""}>${esc(s.label)}</option>`).join("")}</select></label>`;
    const numbers = `<label class="ps-num"><span>Numbers (top of A first)</span><input id="psNumbers" value="${nums}" spellcheck="false" autocomplete="off"></label><span class="ps-rand">Random: <button class="mini" data-rand="6">6</button><button class="mini" data-rand="100">100</button><button class="mini" data-rand="500">500</button></span>`;
    if (mode === "c") return `${numbers}<label class="sel"><span>Strategy</span><select id="psFlag">${["--adaptive", "--simple", "--medium", "--complex"].map((f) => `<option${f === store.get("ps:flag", "--adaptive") ? " selected" : ""}>${f}</option>`).join("")}</select></label><button class="btn" id="psRunC">Run ./push_swap</button>`;
    if (mode === "yours") return `${numbers}<label class="ps-ops-in"><span>Your push_swap output (one operation per line), or run: ./push_swap ${"$"}ARG</span><textarea id="psYours" rows="4" spellcheck="false" placeholder="pb&#10;ra&#10;pa">${esc(store.get("ps:yours", ""))}</textarea></label><button class="btn" id="psReplay">Replay and check</button>`;
    return `${numbers}<button class="btn" id="psRun">${mode === "manual" ? "Use these numbers" : "Sort them"}</button>`;
  }

  function load() {
    stop();
    error = "";
    if (mode === "example") {
      const s = SCENARIOS[scenario];
      initial = [...s.input]; moves = [...s.moves]; label = s.label;
    } else {
      const nums = parseNumbers(store.get("ps:numbers", "4 67 3 87 23"));
      if (nums === "Error") { error = "Error: numbers must be integers in the int range, without duplicates."; initial = []; moves = []; }
      else if (mode === "yours") {
        initial = nums;
        const ops = parseOps(store.get("ps:yours", ""));
        if (ops === "Error") { error = "Error: the checker reads one operation per line (sa sb ss pa pb ra rb rr rra rrb rrr), with nothing else on the line."; moves = []; }
        else moves = ops;
        label = "Your operations";
      } else if (mode === "manual") { initial = nums; moves = []; label = "Manual sandbox"; }
      else if (mode === "c") { initial = nums; moves = []; label = `Press Run to run ./push_swap ${store.get("ps:flag", "--adaptive")} on these numbers`; }
      else {
        initial = nums;
        const pick = mode === "adaptive" ? adaptivePick(nums) : mode;
        moves = STRATEGIES[pick].run(nums);
        label = `${mode === "adaptive" ? "Adaptive → " : ""}${STRATEGIES[pick].name} ${STRATEGIES[pick].cls}`;
      }
    }
    index = 0;
    cps = [];
    build();
    render();
  }

  // a copy of both stacks every 128 operations, so any step is quick to reach
  function stateAt(i) {
    const k = Math.min(Math.floor(i / CP), Math.floor(moves.length / CP));
    while (cps.length <= k) {
      const j = cps.length;
      if (j === 0) cps.push({ a: [...initial], b: [] });
      else { const p = cps[j - 1], a = [...p.a], b = [...p.b]; for (let x = (j - 1) * CP; x < j * CP; x++) apply(a, b, moves[x]); cps.push({ a, b }); }
    }
    const a = [...cps[k].a], b = [...cps[k].b];
    for (let x = k * CP; x < i; x++) apply(a, b, moves[x]);
    return { a, b };
  }

  const big = () => initial.length > TILE_MAX;
  function build() {
    const stage = $("psStage");
    for (const t of tiles.values()) t.remove();
    tiles.clear();
    $("psCanvas").hidden = !big();
    stage.classList.toggle("bars", big());
    stage.style.height = big() ? "460px" : `${Math.max(220, 70 + initial.length * 40)}px`;
    if (!big()) for (const v of initial) { const el = document.createElement("div"); el.className = "ps-tile a"; el.textContent = v; stage.appendChild(el); tiles.set(v, el); }
    built = true;
  }

  function draw({ a, b }) {
    const stage = $("psStage"), W = stage.clientWidth;
    if (!big()) {
      for (const [side, stack] of [["a", a], ["b", b]]) stack.forEach((v, i) => {
        const t = tiles.get(v);
        t.className = "ps-tile " + side;
        t.style.transform = `translate(${W * (side === "a" ? 0.08 : 0.58)}px, ${52 + i * 40}px)`;
      });
      return;
    }
    // bars: width by rank, so a sorted stack is a neat triangle
    const c = $("psCanvas"), dpr = devicePixelRatio || 1, H = 460;
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px";
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const n = initial.length, rank = new Map([...initial].sort((x, y) => x - y).map((v, k) => [v, k]));
    const top = 44, rowH = (H - top - 8) / n, half = W / 2;
    for (const [stack, x0] of [[a, 10], [b, half + 10]]) stack.forEach((v, i) => {
      const r = rank.get(v);
      g.fillStyle = `hsl(${170 + (r / n) * 120}, 62%, ${46 + (r / n) * 14}%)`;
      g.fillRect(x0, top + i * rowH, Math.max(2, ((r + 1) / n) * (half - 24)), Math.max(1, rowH - (rowH > 3 ? 1 : 0)));
    });
  }

  function render() {
    if (!built) build();
    const st = stateAt(index);
    draw(st);
    const ok = !error && isSorted(st.a, st.b) && initial.length > 0;
    $("psDisorder").textContent = `${(disorder(initial) * 100).toFixed(2)}%`;
    $("psCounter").textContent = `${index} / ${moves.length}`;
    $("psChecker").textContent = error ? "Error" : ok ? "OK" : "KO";
    $("psChecker").className = error ? "bad" : ok ? "ok" : "bad";
    $("psStrategy").textContent = label || "-";
    const note = error || (index === 0 ? `${label}. Initial state: the first number is the top of A.` : `${moves[index - 1]}: ${DESCRIPTIONS[moves[index - 1]]}`) + (ok && index ? " Sorting complete." : "");
    $("psNote").textContent = note;
    $("psNote").classList.toggle("bad", !!error);
    const seek = $("psSeek");
    seek.max = moves.length; seek.value = index;
    $("psPrev").disabled = index === 0;
    $("psNext").disabled = index === moves.length;
    $("psPlay").disabled = moves.length === 0;
    // only the operations around the current one, so 6000 of them stay light
    const from = Math.max(0, index - 150), to = Math.min(moves.length, index + 150);
    $("psTrace").innerHTML = (from ? `<span class="ps-more">…${from} before</span>` : "") + moves.slice(from, to).map((op, k) => { const i = from + k; return `<button class="ps-chip${i === index - 1 ? " current" : i < index ? " done" : ""}" data-psgo="${i + 1}">${op}</button>`; }).join("") + (to < moves.length ? `<span class="ps-more">${moves.length - to} after…</span>` : "");
    const cur = $("psTrace").querySelector(".current");
    if (cur) cur.scrollIntoView({ block: "nearest" });
    const b = bench(moves), gr = grade(initial.length, moves.length);
    $("psBench").innerHTML = `<p>${moves.length} operations for ${initial.length} numbers · disorder ${(disorder(initial) * 100).toFixed(2)}% · ${esc(label)}${gr ? ` · <b class="${gr === "too many operations" ? "bad" : "ok"}">${gr}</b> for ${initial.length} numbers` : ""}</p><div class="ps-counts">${OPS.map((o) => `<span><b>${o}</b> ${b.counts[o]}</span>`).join("")}</div><p class="ps-small">Subject targets: 100 numbers in under 700 (excellent), 1500 (good) or 2000 (pass); 500 numbers in under 5500, 8000 or 12000.</p>`;
  }

  function stop() { clearTimeout(timer); cancelAnimationFrame(raf); timer = null; raf = null; $("psPlay").textContent = "▶ Animate"; }
  const step = (t) => { index = Math.max(0, Math.min(moves.length, t)); render(); };
  function play() {
    if (timer || raf) { stop(); return; }
    if (index === moves.length) step(0);
    $("psPlay").textContent = "Ⅱ Pause";
    const speed = Number($("psSpeed").value);
    if (speed === 0) {
      // fastest: the whole run in about six seconds, several operations per frame
      const per = Math.max(1, Math.ceil(moves.length / 360));
      const frame = () => { if (index >= moves.length) { stop(); return; } step(index + per); raf = requestAnimationFrame(frame); };
      raf = requestAnimationFrame(frame);
      return;
    }
    const tick = () => { if (index >= moves.length) { stop(); return; } step(index + 1); timer = setTimeout(tick, speed); };
    timer = setTimeout(tick, 100);
  }

  // builds push_swap from the exercises, runs it with the chosen flag and --bench, then replays what it printed
  async function runC() {
    if (cBusy) return;
    stop();
    const flag = store.get("ps:flag", "--adaptive");
    const nums = parseNumbers(store.get("ps:numbers", ""));
    if (nums === "Error") { error = "Error: numbers must be integers in the int range, without duplicates."; render(); return; }
    if (flag === "--simple" && nums.length > 200) { error = "--simple on more than 200 numbers prints tens of thousands of operations: too slow to run here. Try --medium or --complex, or compile it with make."; render(); return; }
    cBusy = true; error = ""; cErr = "";
    $("psNote").textContent = `Running ./push_swap ${flag} --bench on ${nums.length} numbers, in your browser…`;
    const { parts, job } = project.program();
    const code = parts.filter((p) => p.file !== "Makefile"), yours = code.filter((p) => p.yours).length;
    const whose = yours === code.length ? "your code" : yours ? `${yours} of your files, the rest built in` : "built-in code";
    const r = await runInWorker({ ...job, argv: [flag, "--bench", ...nums.map(String)], maxSteps: 40000000 }, 90000);
    cBusy = false;
    initial = nums;
    if (!r) { error = "./push_swap ran for too long here and was stopped."; moves = []; }
    else if (r.error || r.out === undefined) { error = `./push_swap stopped: ${r.error || r.msgs.join(" ")}`; moves = []; }
    else {
      const ops = parseOps(r.out || "");
      moves = ops === "Error" ? [] : ops;
      if (ops === "Error") error = "The program printed something that is not an operation.";
      cErr = r.err || "";
      label = `./push_swap ${flag} (${whose}, run here)`;
    }
    index = 0; cps = []; build(); render(); renderCode();
  }

  function renderCode() {
    const box = $("psCode");
    box.hidden = mode !== "c";
    if (box.hidden) return;
    $("psErr").textContent = cErr || "(run it to see the --bench lines)";
    const { parts } = project.program();
    $("psFiles").innerHTML = [...parts.map((p) => [p.file, p.yours]), [README, false]].map(([f, yours]) => `<button class="chip-btn${f === cFile ? " on" : ""}" data-cfile="${esc(f)}"${yours ? ' title="your file"' : ""}>${yours ? "✓ " : ""}${esc(f)}</button>`).join("");
    const part = parts.find((p) => p.file === cFile);
    // a built-in solution stays covered until asked for: write yours first
    const hidden = part && !part.yours && !peeked.has(part.id);
    $("psPeek").hidden = !hidden;
    $("psSrc").hidden = !!hidden;
    if (hidden) $("psPeek").innerHTML = `<p>Your <b>${esc(part.file)}</b> does not pass yet, so the built-in one runs. Seeing it gives the answer to that exercise away.</p><button class="btn ghost" data-goex="${esc(part.id)}">Write it yourself</button> <button class="link" data-peek="${esc(part.id)}">Show it anyway</button>`;
    else if (part) $("psSrc").textContent = part.code;
    else loadReadme().then((text) => { if (cFile === README) $("psSrc").textContent = text; }).catch(() => { $("psSrc").textContent = "The write-up could not be loaded."; });
  }

  function setMode(m) {
    mode = m; store.set("ps:mode", m);
    for (const b of root.querySelectorAll(".ps-tabs [data-mode]")) b.setAttribute("aria-selected", b.dataset.mode === m);
    $("psInputs").innerHTML = inputsHtml();
    renderCode();
    $("psSpeed").value = big() && m !== "example" ? "0" : $("psSpeed").value;
    load();
    if (big()) $("psSpeed").value = "0";
  }

  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-mode]");
    if (t && root.contains(t)) { setMode(t.dataset.mode); return; }
    const r = e.target.closest("[data-rand]");
    if (r) { const v = randomNumbers(+r.dataset.rand).join(" "); store.set("ps:numbers", v); $("psNumbers").value = v; if (mode !== "yours") { load(); if (big()) $("psSpeed").value = "0"; } return; }
    const g = e.target.closest("[data-psgo]");
    if (g) { stop(); step(+g.dataset.psgo); return; }
    const o = e.target.closest("[data-op]");
    if (o) { stop(); if (mode === "example") return; moves = moves.slice(0, index).concat(o.dataset.op); cps = []; step(index + 1); return; }
    if (e.target.id === "psRun") { store.set("ps:numbers", $("psNumbers").value); load(); if (big()) $("psSpeed").value = "0"; }
    const cf = e.target.closest("[data-cfile]");
    if (cf) { cFile = cf.dataset.cfile; renderCode(); return; }
    const pk = e.target.closest("[data-peek]");
    if (pk) { peeked.add(pk.dataset.peek); project.peek(pk.dataset.peek); renderCode(); return; }
    const go = e.target.closest("[data-goex]");
    if (go) { stop(); project.open(go.dataset.goex); return; }
    if (e.target.id === "psRunC") { store.set("ps:numbers", $("psNumbers").value); store.set("ps:flag", $("psFlag").value); runC(); return; }
    if (e.target.id === "psReplay") { store.set("ps:numbers", $("psNumbers").value); store.set("ps:yours", $("psYours").value); load(); }
    if (e.target.id === "psReset") { stop(); step(0); }
    if (e.target.id === "psPrev") { stop(); step(index - 1); }
    if (e.target.id === "psNext") { stop(); step(index + 1); }
    if (e.target.id === "psPlay") play();
  });
  root.addEventListener("change", (e) => { if (e.target.id === "psScenario") { scenario = e.target.value; load(); } });
  root.addEventListener("input", (e) => { if (e.target.id === "psSeek") { stop(); step(+e.target.value); } });
  window.addEventListener("resize", () => { if (!root.hidden) render(); });

  return {
    show() { setMode(mode); },
    hide() { stop(); },
  };
}

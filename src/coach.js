// The Coach tab: a chat with a model running on the student's own computer,
// reached through the local server's /llm/ proxy (see tools/serve.py). On the
// hosted site there is no proxy, so the tab explains how to run it locally.

import { contextText, buildMessages, stripThink, parseSSE, guardReply } from "./coachcore.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const QUICK = ["Why does this test fail?", "What happens at the step I'm looking at?", "Which idea am I missing?"];

// a little Markdown: paragraphs, bullet lists, **bold** and `names`
function md(text) {
  return text.split(/\n{2,}/).map((block) => {
    const lines = block.split("\n");
    if (lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ""))}</li>`).join("")}</ul>`;
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}
const inline = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");

// app: { info() → context fields, key() → which conversation, store }
export function createCoach(app, $) {
  const view = $("coachView");
  const chats = new Map();
  let state = "unknown", models = [], busy = null, note = "";

  const chat = () => { const k = app.key(); if (!chats.has(k)) chats.set(k, []); return chats.get(k); };
  const model = () => { const saved = app.store.get("coach:model", null); return models.includes(saved) ? saved : models[0]; };

  async function connect() {
    // the local server only listens on this computer: anywhere else there is no model to ask
    if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) { state = "hosted"; render(); return; }
    state = "checking";
    render();
    try {
      const res = await fetch("llm/v1/models", { cache: "no-store" });
      if (res.status === 404 || res.status === 405) { state = "hosted"; render(); return; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { state = "down"; note = data.error || `The model server answered ${res.status}.`; render(); return; }
      models = (data.data || data.models || []).map((m) => m.id || m.name).filter(Boolean);
      state = models.length ? "ready" : "empty";
    } catch { state = "hosted"; }
    render();
  }

  function setup() {
    return `<div class="coach-setup">
      <p><b>The coach runs on your own computer</b>, with a model you choose. Nothing is sent to a cloud.</p>
      <ol>
        <li>Install <a href="https://ollama.com" rel="noopener">Ollama</a> and get a model: <code>ollama pull qwen3:8b</code> (or a smaller one, such as <code>qwen2.5-coder:3b</code>).</li>
        <li>Start it: <code>ollama serve</code>.</li>
        <li>Run libft Lens locally from its folder: <code>npm start</code> (or <code>python3 tools/serve.py 8080</code>) and open <code>http://localhost:8080</code>.</li>
      </ol>
      <p class="muted">LM Studio, llama.cpp and other OpenAI-compatible servers work too: <code>python3 tools/serve.py 8080 --llm http://127.0.0.1:1234</code>.</p>
    </div>`;
  }

  function render() {
    const msgs = chat();
    let head;
    if (state === "ready") head = `<span class="coach-st ok">● local model</span><label class="coach-model"><span class="sr">Model</span><select id="coachModel">${models.map((m) => `<option${m === model() ? " selected" : ""}>${esc(m)}</option>`).join("")}</select></label><button class="mini" id="coachClear"${msgs.length ? "" : " disabled"}>Clear</button>`;
    else if (state === "checking" || state === "unknown") head = `<span class="coach-st">looking for a model on this computer…</span>`;
    else if (state === "down") head = `<span class="coach-st bad">● no model server</span><button class="mini" id="coachRetry">Try again</button>`;
    else if (state === "empty") head = `<span class="coach-st bad">● the model server has no models</span><button class="mini" id="coachRetry">Try again</button>`;
    else head = `<span class="coach-st">● not available on the website</span>`;
    let body;
    if (state === "hosted") body = setup();
    else if (state === "down") body = `<p class="coach-err">${esc(note)}</p>${setup()}`;
    else if (state === "empty") body = `<p class="coach-err">Download a model first, for example <code>ollama pull qwen3:8b</code>, then try again.</p>`;
    else {
      body = `<div class="coach-msgs" id="coachMsgs">${msgs.length ? msgs.map(bubble).join("") : `<p class="coach-hello">Ask about your code: the coach sees your file, the test you are watching and the step in the visualizer. It explains and asks questions, and never writes the code for you.</p>`}</div>
        <div class="coach-quick">${QUICK.map((q) => `<button class="chip-btn" data-ask="${esc(q)}"${busy ? " disabled" : ""}>${esc(q)}</button>`).join("")}</div>
        <form class="coach-form" id="coachForm"><textarea id="coachIn" rows="2" placeholder="Ask the coach (Enter to send, Shift+Enter for a new line)" aria-label="Question for the coach"${state !== "ready" ? " disabled" : ""}></textarea>${busy ? `<button type="button" class="btn" id="coachStop">Stop</button>` : `<button class="btn" type="submit"${state !== "ready" ? " disabled" : ""}>Ask</button>`}</form>`;
    }
    view.innerHTML = `<div class="coach-h">${head}</div>${body}`;
    const box = $("coachMsgs");
    if (box) box.scrollTop = box.scrollHeight;
  }

  function bubble(m) {
    if (m.role === "user") return `<div class="cb me">${esc(m.content)}</div>`;
    if (m.error) return `<div class="cb err">${esc(m.error)}</div>`;
    const shown = m.thinking && !m.text ? `<p class="muted">thinking…</p>` : md(m.text || "") || `<p class="muted">…</p>`;
    return `<div class="cb ai">${shown}</div>`;
  }

  async function ask(question) {
    question = question.trim();
    if (!question || busy || state !== "ready") return;
    const msgs = chat();
    const history = msgs.filter((m) => !m.error && (m.role === "user" || m.text)).map((m) => ({ role: m.role, content: m.role === "user" ? m.content : m.text }));
    msgs.push({ role: "user", content: question });
    const reply = { role: "assistant", text: "", thinking: false };
    msgs.push(reply);
    busy = new AbortController();
    render();
    const update = () => { const box = $("coachMsgs"); if (box && box.lastElementChild) { box.lastElementChild.outerHTML = bubble(reply); box.scrollTop = box.scrollHeight; } };
    try {
      const res = await fetch("llm/v1/chat/completions", {
        method: "POST", signal: busy.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: model(), stream: true, temperature: 0.3, messages: buildMessages({ context: contextText(app.info()), history, question, model: model() }) }),
      });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || `The model server answered ${res.status}.`); }
      const reader = res.body.getReader(), dec = new TextDecoder();
      let raw = "", rest = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const p = parseSSE(rest + dec.decode(value, { stream: true }));
        rest = p.rest;
        for (const d of p.deltas) raw += d.content;
        const t = stripThink(raw);
        reply.thinking = t.thinking || (!t.text && p.deltas.some((d) => d.thinking));
        reply.text = guardReply(t.text);
        update();
        if (p.done) break;
      }
      if (!reply.text) reply.error = "The model gave no answer. Try again, or pick another model.";
    } catch (e) {
      if (e.name === "AbortError") { if (!reply.text) reply.error = "Stopped."; }
      else reply.error = e.message || "The model server could not be reached.";
    }
    busy = null;
    render();
  }

  view.addEventListener("click", (e) => {
    const q = e.target.closest("[data-ask]");
    if (q) { ask(q.dataset.ask); return; }
    if (e.target.id === "coachStop" && busy) busy.abort();
    if (e.target.id === "coachClear") { chats.set(app.key(), []); render(); }
    if (e.target.id === "coachRetry") connect();
  });
  view.addEventListener("change", (e) => { if (e.target.id === "coachModel") app.store.set("coach:model", e.target.value); });
  view.addEventListener("submit", (e) => { e.preventDefault(); const t = $("coachIn"); const v = t.value; t.value = ""; ask(v); });
  view.addEventListener("keydown", (e) => { if (e.target.id === "coachIn" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("coachForm").requestSubmit(); } });

  return {
    // the tab opened: look for a model the first time, then show this exercise's conversation
    show() { if (state === "unknown" || state === "hosted") connect(); else render(); },
    // another exercise: its own conversation
    switched() { if (!busy) render(); },
  };
}

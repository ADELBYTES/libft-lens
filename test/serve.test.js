// The local server's model proxy: only its own pages, only two paths,
// streamed answers, and a clear error when no model server is running.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const SERVE = fileURLToPath(new URL("../tools/serve.py", import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// a stand-in model server: lists one model, streams a reply in three pieces
function fakeModel() {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", async () => {
      seen.push({ method: req.method, url: req.url, body });
      if (req.url === "/v1/models") { res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"data":[{"id":"tiny"}]}'); return; }
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      for (const w of ["Look ", "at line ", "3."]) { res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: w } }] })}\n\n`); await sleep(40); }
      res.end("data: [DONE]\n\n");
    });
  });
  return new Promise((r) => server.listen(0, "127.0.0.1", () => r({ server, seen, port: server.address().port })));
}

async function startServe(port, llm) {
  const p = spawn("python3", [SERVE, String(port), "--llm", llm], { stdio: "ignore" });
  for (let k = 0; k < 50; k++) {
    try { await fetch(`http://127.0.0.1:${port}/index.html`); return p; } catch { await sleep(100); }
  }
  p.kill();
  throw new Error("serve.py did not start");
}

test("the proxy forwards the two model paths and streams the answer", async () => {
  const m = await fakeModel();
  const port = 18000 + Math.floor(Math.random() * 1000);
  const p = await startServe(port, `http://127.0.0.1:${m.port}`);
  try {
    const base = `http://127.0.0.1:${port}`;
    const models = await (await fetch(`${base}/llm/v1/models`)).json();
    assert.equal(models.data[0].id, "tiny");
    const res = await fetch(`${base}/llm/v1/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json", Origin: base }, body: '{"model":"tiny","stream":true}' });
    assert.equal(res.status, 200);
    const reader = res.body.getReader();
    let chunks = 0, text = "";
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks++; text += new TextDecoder().decode(value); }
    assert.ok(chunks >= 2, `streamed in ${chunks} piece(s)`);
    assert.match(text, /at line /);
    assert.equal(m.seen.at(-1).body, '{"model":"tiny","stream":true}');
    // another website open in the browser cannot use it
    const evil = await fetch(`${base}/llm/v1/chat/completions`, { method: "POST", headers: { Origin: "https://evil.example" }, body: "{}" });
    assert.equal(evil.status, 403);
    // nothing else of the model server is reachable
    assert.equal((await fetch(`${base}/llm/api/pull`, { method: "POST", headers: { Origin: base }, body: "{}" })).status, 404);
    assert.equal((await fetch(`${base}/llm/api/tags`)).status, 404);
  } finally { p.kill(); m.server.close(); }
});

test("with no model server, the proxy answers 502 with a readable error", async () => {
  const port = 19000 + Math.floor(Math.random() * 1000);
  const p = await startServe(port, "http://127.0.0.1:9");
  try {
    const res = await fetch(`http://127.0.0.1:${port}/llm/v1/models`);
    assert.equal(res.status, 502);
    assert.match((await res.json()).error, /No model server/);
  } finally { p.kill(); }
});

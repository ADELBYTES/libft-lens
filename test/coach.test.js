import test from "node:test";
import assert from "node:assert/strict";
import { SYSTEM_RULES, contextText, buildMessages, stripThink, parseSSE, guardReply, NOTE } from "../src/coachcore.js";

test("code in a fenced block is removed, even when the block never closes", () => {
  const a = guardReply("Try this:\n```c\nwhile (s[i])\n\ti++;\n```\nWhat stops the loop?");
  assert.ok(!/i\+\+|while \(s\[i\]\)/.test(a), a);
  assert.ok(a.includes(NOTE) && a.includes("What stops the loop?"));
  const b = guardReply("Here it is:\n```c\nreturn (i");
  assert.ok(!/return/.test(b) && b.includes(NOTE), b);
});

test("bare C lines are removed, prose stays", () => {
  const prose = "Look at line 7: the loop stops one cell too late. What does the cell after the last letter hold?";
  assert.equal(guardReply(prose), prose);
  const a = guardReply("Write this:\nsize_t\ti;\n\ni = 0;\nwhile (s[i] != '\\0')\n\ti++;\nreturn (i);\nThen test it.");
  for (const bad of ["size_t", "i = 0;", "while (", "i++;", "return (i);"]) assert.ok(!a.includes(bad), `${bad} removed from: ${a}`);
  assert.ok(a.includes("Then test it."));
  assert.equal(a.split(NOTE).length - 1, 1, "neighbouring code lines become one note");
  assert.ok(!guardReply("int\tft_strlen(char *s)\n{\n}").includes("ft_strlen(char"));
});

test("short inline names stay, inline code does not", () => {
  assert.equal(guardReply("Compare `s[i]` with `'\\0'`."), "Compare `s[i]` with `'\\0'`.");
  const a = guardReply("Just write `return (ft_strlen(s) + 1);` there.");
  assert.ok(!a.includes("ft_strlen(s)") && a.includes("(code removed)"), a);
});

test("thinking is hidden, also while it is still going", () => {
  assert.deepEqual(stripThink("<think>plan the answer</think>Look at line 3."), { text: "Look at line 3.", thinking: false });
  assert.deepEqual(stripThink("<think>still planning"), { text: "", thinking: true });
  assert.deepEqual(stripThink("Plain answer."), { text: "Plain answer.", thinking: false });
});

test("server-sent events are read across chunk boundaries", () => {
  const one = parseSSE('data: {"choices":[{"delta":{"content":"Lo"}}]}\n\ndata: {"choices":[{"delta":{"con');
  assert.deepEqual(one.deltas, [{ content: "Lo", thinking: "" }]);
  const two = parseSSE(one.rest + 'tent":"ok"}}]}\n\ndata: {"choices":[{"delta":{"reasoning_content":"hmm"}}]}\n\ndata: [DONE]\n\n');
  assert.deepEqual(two.deltas, [{ content: "ok", thinking: "" }, { content: "", thinking: "hmm" }]);
  assert.equal(two.done, true);
});

test("the context says what the student sees, and caps long code", () => {
  const code = Array.from({ length: 320 }, (_, k) => `line ${k + 1}`).join("\n");
  const t = contextText({ where: "libft exercise ft_strlen.c", goal: "Count the characters.", prototypes: ["size_t ft_strlen(const char *s);"], allowed: [], test: { name: "short string", result: 'ft_strlen("hi!"): expected 3, got 4' }, code });
  assert.match(t, /ft_strlen\.c/);
  assert.match(t, /expected 3, got 4/);
  assert.match(t, /Allowed functions: none/);
  assert.match(t, /  1 \| line 1/);
  assert.ok(!t.includes("line 301"));
  assert.match(t, /20 more lines not shown/);
});

test("messages: the rules and the context first, a short history, /no_think for Qwen3 only", () => {
  const history = Array.from({ length: 12 }, (_, k) => ({ role: k % 2 ? "assistant" : "user", content: `m${k}` }));
  const m = buildMessages({ context: "CTX", history, question: "Why?", model: "qwen3:8b" });
  assert.equal(m[0].role, "system");
  assert.ok(m[0].content.startsWith(SYSTEM_RULES) && m[0].content.includes("CTX"));
  assert.equal(m.length, 1 + 8 + 1);
  assert.equal(m.at(-1).content, "Why? /no_think");
  assert.equal(buildMessages({ context: "", history: [], question: "Why?", model: "llama3.2" }).at(-1).content, "Why?");
  assert.match(SYSTEM_RULES, /Never write C code/);
});

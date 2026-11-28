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

test("a sentence that dictates the fix is taken out, explanations stay", () => {
  const a = guardReply("The loop stops at the terminator, so i already holds the length. Return i instead of i + 1. Why does adding 1 count the terminator?");
  assert.ok(!/instead of i \+ 1/.test(a), a);
  assert.ok(a.includes("(the change is yours to find)"));
  assert.ok(a.includes("so i already holds the length") && a.includes("Why does adding 1"));
  const b = guardReply("Change the condition to s[i] != c and it works.");
  assert.ok(!b.includes("s[i] != c"), b);
  const c = guardReply("The length is the number of characters before the terminator, so return i—not i + 1.");
  assert.ok(!/return i—not i \+ 1/.test(c) && c.includes("(the change is yours to find)"), c);
  assert.ok(c.startsWith("The length is the number of characters before the terminator"));
  const keep = "Use the memory view to compare the two cells. Look at what i holds when the loop stops.";
  assert.equal(guardReply(keep), keep);
  const d = guardReply("The fix is to `return i` instead of `i + 1`. Why? And **return i**, not **i + 1**!");
  assert.ok(!/instead of|not \*\*i/.test(d) && d.includes("Why?"), d);
  for (const fine of ["The error is in the return value: the loop ends when s[i] is the terminator.", "What happens if you use the memory view to look at s[3]?"]) assert.equal(guardReply(fine), fine);
});

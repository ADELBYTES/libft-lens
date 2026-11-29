import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "../src/parser.js";
import { run } from "../src/interp.js";
import { summarize } from "../src/worker.js";
import { marks, fileVerdict } from "../src/tester.js";

const res = (src) => summarize(run(parse(src), { trace: false, maxSteps: 20000 }));

test("every check is a numbered mark; exact-size malloc checks are MOK/MKO", () => {
  const r = res(`int main(void) { char *p = malloc(3); __expect_int(1, 1, "a"); __expect_alloc(p, 3, "p"); __expect_alloc(p, 4, "p again"); __expect_int(2, 3, "b"); free(p); return 0; }`);
  const m = marks([{ name: "t" }], [r]);
  assert.deepEqual(m.map((x) => `${x.n}.${x.label}`), ["1.OK", "2.MOK", "3.MKO", "4.KO"]);
  assert.match(m[3].msg, /b: expected 3, got 2/);
});

test("numbering runs on across a function's tests; a leak and a crash get their own mark", () => {
  const ok = res(`int main(void) { __expect_int(1, 1, "x"); return 0; }`);
  const leak = res(`int main(void) { char *p = malloc(4); __expect_ptr(p != 0, 1, "y"); return 0; }`);
  const crash = res(`int main(void) { char *p = 0; __expect_int(p[0], 0, "z"); return 0; }`);
  const m = marks([{ name: "a" }, { name: "b" }, { name: "c" }], [ok, leak, crash]);
  assert.deepEqual(m.map((x) => `${x.n}.${x.label}`), ["1.OK", "2.OK", "3.LEAKS.KO", "4.CRASH"]);
  assert.deepEqual(m.map((x) => x.test), [0, 1, 1, 2]);
  assert.match(m[3].msg, /NULL/);
});

test("a run that never answered is a TIMEOUT; header and Makefile checks are one mark each", () => {
  const m = marks([{ name: "a" }, { name: "b" }], [null, { ok: false, msgs: ["Missing: ft_strlen."] }]);
  assert.deepEqual(m.map((x) => x.label), ["TIMEOUT", "KO"]);
  assert.equal(m[1].msg, "Missing: ft_strlen.");
});

test("a file is OK only when every mandatory mark is OK; bonus marks never fail it", () => {
  const good = { ok: true, msgs: [] }, bad = { ok: false, msgs: ["no bonus rule"] };
  assert.equal(fileVerdict([{ name: "a" }, { name: "b", bonus: true }], marks([{ name: "a" }, { name: "b", bonus: true }], [good, bad])), "OK");
  assert.equal(fileVerdict([{ name: "a" }], marks([{ name: "a" }], [bad])), "KO");
});

test("a judged program test still says CRASH, TIMEOUT or LEAKS.KO", () => {
  const judged = (over) => ({ ok: false, msgs: ["m"], checks: undefined, ...over });
  const m = marks([{ name: "a" }, { name: "b" }, { name: "c" }, { name: "d" }], [
    judged({ error: "NULL pointer dereference" }),
    judged({ error: "Stopped after 3,000,000 steps. Is there a loop whose condition never becomes false?" }),
    judged({ leaked: true }),
    judged({}),
  ]);
  assert.deepEqual(m.map((x) => x.label), ["CRASH", "TIMEOUT", "LEAKS.KO", "KO"]);
});

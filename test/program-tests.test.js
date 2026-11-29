// Program tests: the student's own main runs with arguments, and the page judges what it printed.
import test from "node:test";
import assert from "node:assert/strict";
import { jobFor, finishResult } from "../src/project.js";
import { compile } from "../src/program.js";
import { run } from "../src/interp.js";
import { summarize } from "../src/worker.js";
import { parse } from "../src/parser.js";

const code = "#include <unistd.h>\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc < 2)\n\t{\n\t\twrite(2, \"Error\\n\", 6);\n\t\treturn (1);\n\t}\n\twrite(1, argv[1], 1);\n\treturn (0);\n}\n";
const exec = (t) => finishResult(t, summarize(run(compile(jobFor(t, code, null, {})), { trace: false, argv: jobFor(t, code, null, {}).argv })));

test("a program test runs main with its arguments and the judge reads what it printed", () => {
  const t = { name: "prints the first letter", argv: ["xyz"], judge: (r) => ({ ok: r.out === "x", msgs: r.out === "x" ? [] : [`got ${r.out}`] }) };
  assert.equal(exec(t).ok, true);
  const bad = { name: "expects y", argv: ["xyz"], judge: (r) => ({ ok: r.out === "y", msgs: ["expected y"] }) };
  const r = exec(bad);
  assert.equal(r.ok, false);
  assert.deepEqual(r.msgs, ["expected y"]);
  assert.equal(r.checks, undefined, "a judged result counts as one mark in the tester");
  const err = { name: "no arguments", argv: [], judge: (x) => ({ ok: x.err === "Error\n" && x.out === "", msgs: [] }) };
  assert.equal(exec(err).ok, true);
});

test("__expect_err checks and clears the standard error", () => {
  const r = run(parse(`#include <unistd.h>\nint main(void) { write(2, "a\\n", 2); __expect_err("a\\n", "stderr"); write(2, "b", 1); __expect_err("b", "again"); return 0; }`));
  assert.deepEqual(r.expects.map((x) => x.ok), [true, true]);
});

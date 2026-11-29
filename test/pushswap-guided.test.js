// The guided push_swap project: its solutions are the reference files, its
// program tests cannot be fooled, its checks catch a wrong header or Makefile,
// and its everyday names never leak into other projects.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PACKS } from "../src/exercises.js";
import { refOf, testsOf, jobFor, finishResult, filesFor, kindOf, fileOf, exOfFn, specOf, pushSwapProgram } from "../src/project.js";
import { check } from "../src/pushswap-core.js";
import { compile, assemble } from "../src/program.js";
import { run } from "../src/interp.js";
import { summarize } from "../src/worker.js";
import { checkFunction, fileCheck, linkable } from "../src/checks.js";

const DIR = fileURLToPath(new URL("../projects/push_swap/", import.meta.url));
const lib = (owner) => (fn) => { const ex = exOfFn(fn); return ex && ex !== owner && linkable(fn, "push_swap") ? { code: refOf(ex).full, from: "built-in", unit: ex } : null; };
const runTest = (code, t, owner = "ps:main") => {
  const job = jobFor(t, code, lib(owner), filesFor(owner));
  return finishResult(t, summarize(run(compile(job), { trace: false, quietFiles: ["lib"], argv: job.argv, maxSteps: job.maxSteps || 150000 })));
};
const mainTest = (re) => testsOf("ps:main").find((t) => re.test(t.name));
const PRE = '#include "push_swap.h"\n\n';

test("every push_swap solution is the reference file in projects/push_swap", () => {
  for (const id of PACKS.push_swap.order) {
    const file = readFileSync(DIR + fileOf(id), "utf8");
    // drop the 42 header (11 lines) and the comments above functions
    const body = file.split("\n").slice(11).join("\n").replace(/^\/\*.*?\*\/\n/gms, (m) => (fileOf(id).endsWith(".c") ? "" : m));
    assert.equal(refOf(id).full.trim(), body.trim(), `${id} matches projects/push_swap/${fileOf(id)}`);
  }
});

test("a program that prints the right moves and then crashes, loops or leaks is still KO", () => {
  const t = mainTest(/three numbers/);
  const crash = `${PRE}int\tmain(void)\n{\n\tint\t*p;\n\n\twrite(1, "sa\\nrra\\n", 7);\n\tp = 0;\n\treturn (*p);\n}\n`;
  const loop = `${PRE}int\tmain(void)\n{\n\twrite(1, "sa\\nrra\\n", 7);\n\twhile (1)\n\t\t;\n\treturn (0);\n}\n`;
  const leak = `${PRE}int\tmain(void)\n{\n\tchar\t*p;\n\n\tp = malloc(4);\n\tp[0] = 0;\n\twrite(1, "sa\\nrra\\n", 7);\n\treturn (0);\n}\n`;
  const good = `${PRE}int\tmain(void)\n{\n\twrite(1, "sa\\nrra\\n", 7);\n\treturn (0);\n}\n`;
  assert.equal(runTest(good, t).ok, true, "those two moves sort 3 2 1");
  for (const [code, why] of [[crash, /NULL|crash|invalid|segmentation/i], [loop, /steps/], [leak, /Leaked/]]) {
    const r = runTest(code, t);
    assert.equal(r.ok, false);
    assert.match(r.msgs.join(" "), why);
  }
});

test("wrong output is explained: not sorted, not an operation, Error on the wrong stream", () => {
  const say = (s, fd = 1) => `${PRE}int\tmain(void)\n{\n\twrite(${fd}, "${s}", ${s.replace(/\\n/g, "\n").length});\n\treturn (0);\n}\n`;
  assert.match(runTest(say("sa\\n"), mainTest(/three numbers/)).msgs.join(" "), /do not sort/);
  assert.match(runTest(say("swap\\n"), mainTest(/three numbers/)).msgs.join(" "), /only operations/);
  assert.match(runTest(say("Error\\n", 1), mainTest(/a word is an error/)).msgs.join(" "), /standard error/);
  assert.equal(runTest(say("Error\\n", 2), mainTest(/a duplicate/)).ok, true);
});

test("the starter main.c compiles and every program test ends, most of them KO", () => {
  const results = testsOf("ps:main").map((t) => runTest(refOf("ps:main").starter, t));
  assert.ok(results.filter((r) => !r.ok).length >= 8);
  assert.ok(results.every((r) => !r.msgs.some((m) => /Does not compile/.test(m))));
});

test("the header check wants the operation numbers the other files rely on", () => {
  const define = testsOf("ps:push_swap.h").find((t) => /#defines/.test(t.name));
  const good = refOf("ps:push_swap.h").full;
  assert.equal(define.run(good).ok, true);
  assert.match(define.run(good.replace(/# define RA 5/, "# define RA 6")).msgs.join(" "), /RA is 6/);
  assert.match(define.run(good.replace(/# define OUT_SIZE 4096\n/, "")).msgs.join(" "), /OUT_SIZE 4096 is missing/);
});

test("the Makefile check wants a program linked with cc from every object", () => {
  const link = testsOf("ps:Makefile").find((t) => /links push_swap/.test(t.name));
  const good = refOf("ps:Makefile").full;
  assert.equal(link.run(good).ok, true);
  assert.equal(link.run(good.replace("$(CC) $(CFLAGS) $(OBJS) -o $(NAME)", "ar rcs $(NAME) $(OBJS)")).ok, false);
  assert.match(link.run(good.replace("$(CC) $(CFLAGS) $(OBJS) -o $(NAME)", "$(CC) $(CFLAGS) main.o -o $(NAME)")).msgs.join(" "), /leaves out stack\.o/);
});

test("push_swap's everyday names stay out of other projects", () => {
  const code = "static int\tsame(int a, int b)\n{\n\treturn (a == b);\n}\n\nint\trotate(int x)\n{\n\treturn (same(x, 0) + at(x));\n}\n";
  const program = compile(assemble({ code: code + "\nint\tat(int x)\n{\n\treturn (x);\n}\n" }));
  for (const name of ["same", "rotate", "at"]) {
    const fn = program.items.find((it) => it.k === "func" && it.name === name);
    for (const pack of ["libft", "ft_printf", null]) assert.equal(checkFunction(program, fn, { pack }).protoOk, undefined, `${name} in ${pack}`);
  }
  assert.ok(!fileCheck(program, code, { pack: "libft" }).some((x) => /push_swap\.h/.test(x.msg)));
  assert.equal(linkable("msort", "libft"), false);
  assert.equal(linkable("ft_strlen", "push_swap"), true, "libft is allowed in push_swap");
});

test("main has a prototype and allowed functions for its card, without being linkable", () => {
  assert.equal(specOf("main").proto, "int main(int argc, char **argv);");
  assert.deepEqual(specOf("main").allowed, ["read", "write", "malloc", "free", "exit"]);
  assert.equal(exOfFn("main"), null);
  assert.equal(PACKS.push_swap.order.filter((n) => kindOf(n) === "c").length, 11);
});

test("the simulator builds your passing files with built-in ones for the rest", () => {
  const nums = ["5", "2", "9", "-1", "7", "0", "3", "8"];
  const sorts = (job) => {
    const r = run(compile(job), { trace: false, quietFiles: ["lib"], argv: ["--bench", ...nums], maxSteps: 3000000 });
    assert.equal(r.error, null);
    assert.equal(check(nums.map(Number), r.stdout.trim().split("\n")), "OK");
    return r;
  };
  const all = pushSwapProgram(() => null);
  assert.deepEqual(all.parts.map((p) => p.file).slice(0, 3), ["push_swap.h", "Makefile", "stack.c"]);
  assert.ok(all.parts.every((p) => !p.yours));
  sorts(all.job);
  // a mix: your output.c, with a helper whose name a built-in file also uses
  const mine = refOf("ps:output").full.replace(/\bapply\b/g, "merge");
  const mix = pushSwapProgram((id) => (id === "ps:output" ? mine : null));
  assert.deepEqual(mix.parts.filter((p) => p.yours).map((p) => p.file), ["output.c"]);
  assert.match(sorts(mix.job).stderr, /total_ops/);
});

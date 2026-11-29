import test from "node:test";
import assert from "node:assert/strict";
import { EX, ORDER, ALL, PACKS } from "../src/exercises.js";
import { insertBlock } from "../src/blocks.js";
import { assemble, compile } from "../src/program.js";
import { run } from "../src/interp.js";
import { summarize } from "../src/worker.js";
import { CATALOG } from "../src/libft.js";
import { checkFunction, normCheck, fileCheck, linkable } from "../src/checks.js";
import { kindOf, fnsOf, exOfFn, packOf, refOf, testsOf, filesFor, jobFor, finishResult } from "../src/project.js";

// link like the app does: whole files of the same project, plus libft where the subject allows it
const libraryFor = (owner) => (fn) => {
  const ex = exOfFn(fn);
  return ex && ex !== owner && linkable(fn, packOf(owner)) ? { code: refOf(ex).full, from: "reference", unit: ex } : null;
};
const runTest = (code, t, owner) => {
  const job = jobFor(t, code, libraryFor(owner), filesFor(owner));
  return finishResult(t, summarize(run(compile(job), { trace: false, quietFiles: ["lib"], argv: job.argv, maxSteps: job.maxSteps || 300000 })));
};
const C_FILES = ALL.filter((n) => kindOf(n) === "c");

test("every function in the subjects belongs to one exercise, and every exercise has tests", () => {
  assert.equal(ORDER.length, 43);
  assert.deepEqual([PACKS.libft.order.length, PACKS.ft_printf.order.length, PACKS.get_next_line.order.length, PACKS.push_swap.order.length], [45, 6, 5, 13]);
  for (const fn of Object.keys(CATALOG)) {
    const ex = exOfFn(fn);
    assert.ok(ex && ALL.includes(ex) && fnsOf(ex).includes(fn), `${fn} is defined by ${ex}`);
  }
  for (const n of ALL) {
    assert.ok(testsOf(n).length, `${n} has tests`);
    assert.equal(EX[n].hints.length, 2, `${n} has two hints`);
    assert.ok(refOf(n).blocks.length >= 1, `${n} has hidden blocks`);
    for (const b of refOf(n).blocks) assert.ok(b.pseudo && b.purpose, `${n} block ${b.n} has purpose and pseudo-step`);
  }
});

for (const n of C_FILES) {
  test(`${n}: reference passes, starter compiles, Norm is clean`, () => {
    const { full, starter, blocks } = refOf(n);
    const files = filesFor(n);
    for (const t of testsOf(n).filter((x) => !x.bonus)) {
      const r = runTest(full, t, n);
      assert.ok(r.ok, `${n} / ${t.name}: ${r.msgs.join(" | ")}`);
      assert.deepEqual(r.cc, [], `${n} / ${t.name} compiles cleanly`);
    }
    const program = compile(assemble({ code: full, files }));
    for (const name of fnsOf(n)) {
      const fn = program.items.find((it) => it.k === "func" && it.name === name);
      assert.ok(fn, `${n} defines ${name}`);
      const chk = checkFunction(program, fn, { pack: packOf(n) });
      // push_swap's main has no subject prototype
      if (name !== "main") assert.equal(chk.protoOk, true, `${name} prototype: ${chk.got} vs ${chk.expected}`);
      assert.deepEqual(chk.forbidden, [], `${name} uses only allowed functions`);
    }
    assert.deepEqual(normCheck(program, full), [], `${n} passes the partial Norm check`);
    assert.deepEqual(fileCheck(program, full, { pack: packOf(n) }), [], `${n} has no compile or subject issues`);
    // the starter, and the starter with each single block filled in, must compile
    compile(assemble({ code: starter, files }));
    for (const b of blocks) {
      const one = insertBlock(starter, b);
      assert.ok(one, `${n} placeholder ${b.n} is found`);
      compile(assemble({ code: one, files }));
    }
    // filling in every block gives back the reference
    assert.equal(blocks.reduce((c, b) => insertBlock(c, b), starter), full);
  });
}

for (const n of ALL.filter((x) => kindOf(x) !== "c")) {
  test(`${n}: the reference passes every check, the starter does not`, () => {
    const { full, starter, blocks } = refOf(n);
    for (const t of testsOf(n).filter((x) => !x.bonus)) {
      const r = t.run(full);
      assert.ok(r.ok, `${n} / ${t.name}: ${r.msgs.join(" ")}`);
    }
    assert.ok(testsOf(n).some((t) => !t.run(starter).ok), `${n} starter should not pass`);
    assert.equal(blocks.reduce((c, b) => insertBlock(c, b), starter), full);
  });
}

test("the starter fails at least one test, so students have work to do", () => {
  for (const n of C_FILES) {
    const results = testsOf(n).map((t) => runTest(refOf(n).starter, t, n));
    assert.ok(results.some((r) => !r.ok), `${n} starter should not pass`);
  }
});

test("calling a libft function needs its declaration, like cc", () => {
  const code = "size_t\tft_len2(const char *s)\n{\n\treturn (ft_strlen(s) * 2);\n}\n";
  const bare = compile(assemble({ code }));
  assert.match(fileCheck(bare, code, { pack: "libft" }).map((x) => x.msg).join(" "), /ft_strlen\(\) is used without a declaration: add #include "libft\.h"/);
  const withHeader = '#include "libft.h"\n\n' + code;
  const ok = compile(assemble({ code: withHeader, files: filesFor("ft_strlen") }));
  assert.deepEqual(fileCheck(ok, withHeader, { pack: "libft" }).filter((x) => /declaration/.test(x.msg)), []);
});

// The push_swap reference in projects/push_swap: compiled with the real cc
// and the 42 flags, checked on random inputs with the simulator's checker,
// against the subject's targets, its errors and its --bench output.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { check, randomNumbers } from "../src/pushswap-core.js";
import { parse } from "../src/parser.js";
import { normCheck, fileCheck } from "../src/checks.js";

const DIR = fileURLToPath(new URL("../projects/push_swap/", import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "ps-"));
const BIN = join(tmp, "push_swap");
const C_FILES = readdirSync(DIR).filter((f) => f.endsWith(".c"));
execFileSync("cc", ["-Wall", "-Wextra", "-Werror", ...C_FILES.map((f) => join(DIR, f)), "-o", BIN]);
test.after(() => rmSync(tmp, { recursive: true, force: true }));

const ps = (args) => {
  const r = spawnSync(BIN, args.map(String), { encoding: "utf8" });
  return { out: r.stdout, err: r.stderr, code: r.status };
};
const opsOf = (out) => (out ? out.trimEnd().split("\n") : []);

function measure(flag, n, runs) {
  let max = 0;
  for (let k = 0; k < runs; k++) {
    const nums = randomNumbers(n, 100000);
    const ops = opsOf(ps([...(flag ? [flag] : []), ...nums]).out);
    assert.equal(check(nums, ops), "OK", `${flag || "default"} on ${n} numbers sorts`);
    max = Math.max(max, ops.length);
  }
  return max;
}

test("every strategy sorts; the default passes the subject's targets for 100 and 500", () => {
  assert.ok(measure("", 100, 20) < 2000, "100 numbers in fewer than 2000 operations");
  assert.ok(measure("", 500, 4) < 12000, "500 numbers in fewer than 12000 operations");
  assert.ok(measure("--medium", 100, 10) < 700, "the chunk sort is excellent on 100");
  assert.ok(measure("--medium", 500, 3) < 5500, "the chunk sort is excellent on 500");
  assert.ok(measure("--complex", 500, 2) < 8000, "radix is good on 500");
  measure("--simple", 100, 5);
});

test("small inputs: 3 numbers in at most 2 operations, 5 in at most 12", () => {
  assert.ok(measure("", 3, 30) <= 2);
  assert.ok(measure("", 5, 60) <= 12);
  assert.deepEqual(opsOf(ps([2, 1, 3, 6, 5, 8]).out).length <= 12, true, "the subject's example in 12 or fewer");
});

test("errors on stderr, nothing for no input or sorted input", () => {
  for (const bad of [["0", "one", "2"], ["--simple", "3", "2", "3"], ["2147483648"], ["-2147483649"], [""], ["1", "+"], ["--simple", "--complex", "1", "2"], ["--fast", "1"]]) {
    const r = ps(bad);
    assert.deepEqual([r.out, r.err], ["", "Error\n"], `Error for ${JSON.stringify(bad)}`);
  }
  assert.deepEqual(ps([]).out, "");
  assert.deepEqual(ps([1, 2, 3]).out, "");
  assert.deepEqual(ps(["--bench"]).out, "");
  assert.equal(check([3, 2, 1], opsOf(ps(["3 2 1"]).out)), "OK", "numbers in one quoted argument");
  assert.equal(check([-5, 0, 7, 2], opsOf(ps(["-5", "+0", "7", "2"]).out)), "OK", "signs");
});

test("--bench goes to stderr with the disorder, the strategy and every count", () => {
  const r = ps(["--bench", "--medium", 4, 67, 3, 87, 23]);
  assert.equal(check([4, 67, 3, 87, 23], opsOf(r.out)), "OK");
  assert.match(r.err, /\[bench\] disorder: 40\.00%/);
  assert.match(r.err, /\[bench\] strategy: medium \(chunk sort\), O\(n\*sqrt\(n\)\)/);
  assert.match(r.err, new RegExp(`\\[bench\\] total_ops: ${opsOf(r.out).length}\\n`));
  assert.match(r.err, /sa: \d+ sb: \d+ ss: \d+ pa: \d+ pb: \d+ ra: \d+ rb: \d+ rr: \d+ rra: \d+ rrb: \d+ rrr: \d+/);
  assert.match(ps(["--bench", 5, 1, 4, 2, 3]).err, /strategy: adaptive, chose/);
});

test("the sources pass the partial Norm check and what cc -Wall -Wextra -Werror refuses", () => {
  const files = { "push_swap.h": readFileSync(join(DIR, "push_swap.h"), "utf8") };
  for (const f of C_FILES) {
    const src = readFileSync(join(DIR, f), "utf8");
    const program = parse(src, { files });
    program.items.forEach((it) => (it.file = "main"));
    assert.deepEqual(normCheck(program, src).map((x) => `${x.line}: ${x.msg}`), [], `${f} Norm`);
    assert.deepEqual(fileCheck(program, src, { pack: null }).map((x) => `${x.line}: ${x.msg}`), [], `${f} cc`);
  }
});

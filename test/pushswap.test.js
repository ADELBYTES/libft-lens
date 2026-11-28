import test from "node:test";
import assert from "node:assert/strict";
import { apply, disorder, isSorted, selectionSort, chunkSort, radixSort, adaptivePick, adaptiveSort, parseNumbers, parseOps, bench, grade, check, randomNumbers } from "../src/pushswap-core.js";

test("the subject's example sorts in 12 operations", () => {
  const ops = ["sa", "pb", "pb", "pb", "ra", "rb", "rra", "rrb", "sa", "pa", "pa", "pa"];
  assert.equal(check([2, 1, 3, 6, 5, 8], ops), "OK");
  const a = [2, 1, 3, 6, 5, 8], b = [];
  apply(a, b, "pa");
  assert.deepEqual([a, b], [[2, 1, 3, 6, 5, 8], []], "pa on an empty B does nothing");
});

test("every strategy sorts, and gives no operation for sorted input", () => {
  for (const n of [1, 2, 3, 5, 100]) {
    const input = randomNumbers(n);
    for (const run of [selectionSort, chunkSort, radixSort, adaptiveSort]) assert.equal(check(input, run(input)), "OK", `${run.name} on ${n}`);
  }
  assert.deepEqual(radixSort([1, 2, 3]), []);
  const big = randomNumbers(500);
  assert.equal(check(big, radixSort(big)), "OK");
});

test("disorder and the adaptive choice follow the subject", () => {
  assert.equal(disorder([1, 2, 3]), 0);
  assert.equal(disorder([3, 2, 1]), 1);
  assert.equal(adaptivePick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), "simple");
  assert.equal(adaptivePick([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]), "complex");
  assert.equal(adaptivePick([2, 1, 4, 3, 6, 5, 10, 9, 8, 7]), "medium");
  assert.ok(isSorted([1, 2]) && !isSorted([1, 2], [3]));
});

test("numbers and operations are read like push_swap and the checker", () => {
  assert.deepEqual(parseNumbers(" 3 -1 +5 0 "), [3, -1, 5, 0]);
  assert.equal(parseNumbers("1 one 2"), "Error");
  assert.equal(parseNumbers("3 2 3"), "Error");
  assert.equal(parseNumbers("2147483648"), "Error");
  assert.deepEqual(parseNumbers("-2147483648 2147483647"), [-2147483648, 2147483647]);
  assert.deepEqual(parseNumbers(""), []);
  assert.deepEqual(parseOps("sa\npb\n"), ["sa", "pb"]);
  assert.equal(parseOps("sa \npb\n"), "Error");
  assert.equal(parseOps("sa\nswap\n"), "Error");
  assert.deepEqual(parseOps(""), []);
});

test("bench counts each operation, and the targets come from the subject", () => {
  const b = bench(["pb", "pb", "ra", "pa", "pa"]);
  assert.equal(b.total, 5);
  assert.deepEqual([b.counts.pb, b.counts.pa, b.counts.ra, b.counts.sa], [2, 2, 1, 0]);
  assert.deepEqual([grade(100, 699), grade(100, 1499), grade(100, 1999), grade(100, 2000)], ["excellent", "good", "pass", "too many operations"]);
  assert.deepEqual([grade(500, 5499), grade(500, 12000), grade(7, 3)], ["excellent", "too many operations", null]);
});

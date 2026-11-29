// push_swap (subject v1.2) as plain functions: the eleven operations, the
// disorder metric, and the four strategies of the author's simulator
// (monorall & amrelhaj): selection O(n²), chunk O(n√n), binary radix
// O(n log n) and adaptive. Stacks are arrays with the top at index 0.

export const OPS = ["sa", "sb", "ss", "pa", "pb", "ra", "rb", "rr", "rra", "rrb", "rrr"];

export const DESCRIPTIONS = {
  sa: "Swap the first two elements of A.",
  sb: "Swap the first two elements of B.",
  ss: "sa and sb at the same time.",
  pa: "Push the top of B onto A.",
  pb: "Push the top of A onto B.",
  ra: "Rotate A: its first element goes to the bottom.",
  rb: "Rotate B: its first element goes to the bottom.",
  rr: "ra and rb at the same time.",
  rra: "Reverse rotate A: its last element comes to the top.",
  rrb: "Reverse rotate B: its last element comes to the top.",
  rrr: "rra and rrb at the same time.",
};

export function apply(a, b, op) {
  const swap = (s) => { if (s.length > 1) [s[0], s[1]] = [s[1], s[0]]; };
  const rot = (s) => { if (s.length > 1) s.push(s.shift()); };
  const rrot = (s) => { if (s.length > 1) s.unshift(s.pop()); };
  if (op === "sa" || op === "ss") swap(a);
  if (op === "sb" || op === "ss") swap(b);
  if (op === "pa" && b.length) a.unshift(b.shift());
  if (op === "pb" && a.length) b.unshift(a.shift());
  if (op === "ra" || op === "rr") rot(a);
  if (op === "rb" || op === "rr") rot(b);
  if (op === "rra" || op === "rrr") rrot(a);
  if (op === "rrb" || op === "rrr") rrot(b);
}

// the share of pairs that are in the wrong order: 0 sorted, 1 reversed
export function disorder(values) {
  let mistakes = 0, pairs = 0;
  for (let i = 0; i < values.length; i++) for (let j = i + 1; j < values.length; j++) { pairs++; if (values[i] > values[j]) mistakes++; }
  return pairs ? mistakes / pairs : 0;
}

export const isSorted = (a, b = []) => b.length === 0 && a.every((v, i) => i === 0 || a[i - 1] < v);

function context(input) {
  const a = [...input], b = [], out = [];
  return { a, b, out, emit: (op) => { apply(a, b, op); out.push(op); } };
}
const ranksOf = (input) => new Map([...input].sort((x, y) => x - y).map((v, k) => [v, k]));

// O(n²): push the minimum to B through the shorter rotation, then bring everything back
export function selectionSort(input) {
  const { a, b, out, emit } = context(input);
  if (isSorted(a)) return out;
  while (a.length > 1) {
    let pos = a.indexOf(Math.min(...a));
    if (pos <= a.length / 2) while (pos-- > 0) emit("ra");
    else { pos = a.length - pos; while (pos-- > 0) emit("rra"); }
    emit("pb");
  }
  while (b.length) emit("pa");
  return out;
}

// O(n√n): push √n chunks of ranks to B, then bring back the largest of each chunk first
export function chunkSort(input) {
  const { a, b, out, emit } = context(input);
  if (isSorted(a)) return out;
  const ranks = ranksOf(input), size = Math.ceil(Math.sqrt(input.length)), counts = [];
  for (let lower = 0; lower < input.length; lower += size) {
    const upper = lower + size, count = a.length;
    let pushed = 0;
    for (let i = 0; i < count; i++) {
      const r = ranks.get(a[0]);
      if (r >= lower && r < upper) { emit("pb"); pushed++; } else emit("ra");
    }
    counts.push(pushed);
  }
  for (let c = counts.length - 1; c >= 0; c--) {
    let remaining = counts[c];
    while (remaining > 0) {
      let pos = 0;
      for (let i = 1; i < remaining; i++) if (b[i] > b[pos]) pos = i;
      for (let i = 0; i < pos; i++) emit("rb");
      emit("pa");
      for (let i = 0; i < pos; i++) if (b.length > 1) emit("rrb");
      remaining--;
    }
  }
  return out;
}

// O(n log n): least significant bit first on the ranks, one pass per bit
export function radixSort(input) {
  const { a, b, out, emit } = context(input);
  if (isSorted(a)) return out;
  const ranks = ranksOf(input);
  for (let bit = 0; (input.length - 1) >> bit; bit++) {
    let count = a.length;
    while (count-- > 0) emit((ranks.get(a[0]) >> bit) & 1 ? "ra" : "pb");
    while (b.length) emit("pa");
  }
  return out;
}

export const STRATEGIES = {
  simple: { name: "Selection sort", cls: "O(n²)", run: selectionSort },
  medium: { name: "Chunk sort", cls: "O(n√n)", run: chunkSort },
  complex: { name: "Binary radix sort", cls: "O(n log n)", run: radixSort },
};

// the subject's thresholds: below 0.2 simple, below 0.5 medium, otherwise complex
export function adaptivePick(input) {
  const d = disorder(input);
  return d < 0.2 ? "simple" : d < 0.5 ? "medium" : "complex";
}
export const adaptiveSort = (input) => STRATEGIES[adaptivePick(input)].run(input);

// numbers as push_swap reads them: integers in int range, no duplicates, else Error
export function parseNumbers(text) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const seen = new Set(), out = [];
  for (const w of words) {
    if (!/^[+-]?\d+$/.test(w)) return "Error";
    const v = Number(w);
    if (v < -2147483648 || v > 2147483647 || seen.has(v)) return "Error";
    seen.add(v);
    out.push(v);
  }
  return out;
}

// operations as the checker reads them: one per line, nothing else on the line
export function parseOps(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  for (const l of lines) if (!OPS.includes(l)) return "Error";
  return lines;
}

// what --bench prints: the total and each operation's count
export function bench(ops) {
  const counts = Object.fromEntries(OPS.map((o) => [o, 0]));
  for (const o of ops) counts[o]++;
  return { total: ops.length, counts };
}

// the subject's performance targets for 100 and 500 numbers
export function grade(n, total) {
  const t = n === 100 ? [700, 1500, 2000] : n === 500 ? [5500, 8000, 12000] : null;
  if (!t) return null;
  return total < t[0] ? "excellent" : total < t[1] ? "good" : total < t[2] ? "pass" : "too many operations";
}

export function randomNumbers(n, range = 10000, random = Math.random) {
  const set = new Set();
  while (set.size < n) set.add(Math.floor(random() * range * 2) - range);
  return [...set];
}

// replays ops and tells what the checker would say
export function check(input, ops) {
  const a = [...input], b = [];
  for (const o of ops) apply(a, b, o);
  return isSorted(a, b) ? "OK" : "KO";
}

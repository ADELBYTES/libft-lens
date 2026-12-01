// The push_swap pack (subject v1.2): one exercise per file of the reference in
// projects/push_swap, with the header and the Makefile. The function files are
// tested by small drivers; main.c is tested by running the whole program with
// arguments and judging what it printed, as the checker does.

import { check, randomNumbers } from "./pushswap-core.js";

export const PS_PARTS = { psStacks: "Stacks and operations", psInput: "Reading the input", psSort: "Sorting", psMain: "The program" };

// lets the prototype checks read the structures without the student's header
export const PS_PRELUDE = "typedef struct s_stack { int *v; int cap; int top; int size; } t_stack;\ntypedef struct s_ps { t_stack a; t_stack b; int n; int strategy; int used; int bench; long mistakes; int counts[11]; int len; char out[4096]; } t_ps;\n";

// main is not a catalog function (it is never linked into anything else)
export const PS_MAIN = { proto: "int main(int argc, char **argv);", allowed: ["read", "write", "malloc", "free", "exit"] };

const f = (ex, proto, part, allowed = []) => ({ part, pack: "push_swap", proto, allowed, ex: "ps:" + ex, prelude: PS_PRELUDE });

export const CATALOG_PS = {
  at: f("stack", "int at(t_stack *s, int i);", "psStacks"),
  swap_top: f("stack", "void swap_top(t_stack *s);", "psStacks"),
  push_top: f("stack", "void push_top(t_stack *from, t_stack *to);", "psStacks"),
  rotate: f("stack", "void rotate(t_stack *s);", "psStacks"),
  rrotate: f("stack", "void rrotate(t_stack *s);", "psStacks"),
  flush_out: f("output", "void flush_out(t_ps *ps);", "psStacks", ["write"]),
  do_op: f("output", "void do_op(t_ps *ps, int op);", "psStacks", ["write"]),
  is_space: f("parse_utils", "int is_space(char c);", "psInput"),
  same: f("parse_utils", "int same(char *a, char *b);", "psInput"),
  read_number: f("parse_utils", "int read_number(char *s, int len, int *out);", "psInput"),
  count_words: f("parse", "int count_words(int argc, char **argv);", "psInput"),
  parse_args: f("parse", "int parse_args(t_ps *ps, int argc, char **argv, int *nums);", "psInput"),
  msort: f("msort", "void msort(int *v, int *tmp, int n, long *inv);", "psInput"),
  has_twins: f("msort", "int has_twins(int *sorted, int n);", "psInput"),
  init_ps: f("setup", "void init_ps(t_ps *ps);", "psInput"),
  init_stacks: f("setup", "int init_stacks(t_ps *ps, int *nums, int n);", "psInput", ["malloc", "free"]),
  is_sorted: f("helpers", "int is_sorted(t_ps *ps);", "psSort"),
  index_of: f("helpers", "int index_of(t_stack *s, int want_max);", "psSort"),
  bring_top: f("helpers", "void bring_top(t_ps *ps, int on_b, int pos);", "psSort"),
  sort_three: f("helpers", "void sort_three(t_ps *ps);", "psSort"),
  sort_simple: f("strategies", "void sort_simple(t_ps *ps);", "psSort"),
  sort_complex: f("strategies", "void sort_complex(t_ps *ps);", "psSort"),
  run_strategy: f("strategies", "void run_strategy(t_ps *ps);", "psSort"),
  sort_medium: f("medium", "void sort_medium(t_ps *ps);", "psSort"),
  print_bench: f("bench", "void print_bench(t_ps *ps);", "psMain", ["write"]),
};

export const ORDER_PS = ["ps:push_swap.h", "ps:Makefile", "ps:stack", "ps:output", "ps:parse_utils", "ps:parse", "ps:msort", "ps:setup", "ps:helpers", "ps:strategies", "ps:medium", "ps:bench", "ps:main"];

/* ---------------- function tests ---------------- */

// a driver: the header, optional helpers, then a main with one statement per line
const T = (name, body, pre = "", extra = {}) => ({
  name, ...extra,
  code: `#include "push_swap.h"\n\n${pre ? pre.trim() + "\n\n" : ""}int\tmain(void)\n{\n${body.trim().split("\n").map((l) => "\t" + l.trim()).join("\n")}\n\treturn (0);\n}\n`,
});

const LOAD = `static void	load(t_ps *ps, int *nums, int n)
{
	init_ps(ps);
	init_stacks(ps, nums, n);
}

static void	unload(t_ps *ps)
{
	free(ps->a.v);
	free(ps->b.v);
}`;

const TOTAL = `static int	total(t_ps *ps)
{
	int	op;
	int	sum;

	op = 0;
	sum = 0;
	while (op < 11)
		sum += ps->counts[op++];
	return (sum);
}`;

const RING = `static void	ring(t_stack *s, int *buf, int cap, int size)
{
	s->v = buf;
	s->cap = cap;
	s->top = 0;
	s->size = size;
}

static void	order(t_stack *s, int x, int y, int z, char *what)
{
	__expect_int(at(s, 0) * 100 + at(s, 1) * 10 + at(s, 2), x * 100 + y * 10 + z, what);
}`;

// sorts n numbers (a fixed shuffle) with one strategy and checks the result and the cost
const SORT = (name, n, strategy, limit, extra = {}, mix = "(i * 37 + 11) % n") => T(name, `int		nums[${n}];
t_ps	ps;
int		i;
int		n;

n = ${n};
i = 0;
while (i < n)
{
nums[i] = ${mix};
i++;
}
load(&ps, nums, n);
ps.strategy = ${strategy};
${strategy === "S_ADAPTIVE" ? "" : ""}run_strategy(&ps);
__expect_bool(is_sorted(&ps), 1, "a is sorted and b is empty");
__expect_bool(total(&ps) < ${limit}, 1, "fewer than ${limit} operations");
unload(&ps);`, `${LOAD}\n\n${TOTAL}`, { maxSteps: 5000000, ...extra });

const PICK = (mistakes, want, label) => `nums[0] = 9;
load(&ps, nums, 10);
ps.mistakes = ${mistakes};
ps.strategy = S_ADAPTIVE;
run_strategy(&ps);
__expect_int(ps.used, ${want}, "${label}");
__expect_bool(is_sorted(&ps), 1, "${label}: sorted");
unload(&ps);`;

const PERM = `static void	one(int x, int y, int z, char *what)
{
	t_ps	ps;
	int		nums[3];

	nums[0] = x;
	nums[1] = y;
	nums[2] = z;
	load(&ps, nums, 3);
	sort_three(&ps);
	__expect_bool(is_sorted(&ps) && total(&ps) <= 2, 1, what);
	unload(&ps);
}`;

const BENCH = (setup) => `t_ps	ps;

init_ps(&ps);
${setup}
print_bench(&ps);
__expect_bool(1, 1, "print_bench returned");`;

// the bench report, read leniently: the wording is yours, the facts must be there
const benchJudge = (facts) => (r) => {
  const msgs = [];
  if (r.out !== "") msgs.push(`The report goes to the standard error; the standard output got ${JSON.stringify(r.out.slice(0, 60))}.`);
  for (const [re, what] of facts) if (!re.test(r.err)) msgs.push(`The report is missing ${what}.`);
  return { ok: !msgs.length, msgs };
};

const counts = (list) => list.map(([name, n]) => [new RegExp(`(?<![a-z])${name}\\b\\D{0,3}?${n}(?!\\d)`), `the count of ${name} (${n})`]);

export const TESTS_PS = {
  "ps:stack": [
    T("at reads from the top, wrapping around the ring", `int		buf[4] = {7, 8, 9, 6};
t_stack	s;

ring(&s, buf, 4, 4);
s.top = 2;
__expect_int(at(&s, 0), 9, "at(s, 0)");
__expect_int(at(&s, 1), 6, "at(s, 1)");
__expect_int(at(&s, 3), 8, "at(s, 3), wrapped around");`, RING),
    T("swap_top swaps the first two, also across the end of the ring", `int		buf[3] = {1, 2, 3};
t_stack	s;

ring(&s, buf, 3, 3);
s.top = 2;
swap_top(&s);
order(&s, 1, 3, 2, "after swap_top on 3 1 2");
s.size = 1;
swap_top(&s);
__expect_int(at(&s, 0), 1, "one element stays");`, RING),
    T("push_top moves the top from one ring to the other", `int		x[3] = {1, 2, 3};
int		y[3];
t_stack	a;
t_stack	b;

ring(&a, x, 3, 3);
ring(&b, y, 3, 0);
push_top(&a, &b);
push_top(&a, &b);
__expect_int(a.size * 10 + b.size, 12, "sizes 1 and 2");
__expect_int(at(&b, 0) * 10 + at(&b, 1), 21, "b holds 2 1");
__expect_int(at(&a, 0), 3, "a holds 3");
push_top(&b, &a);
__expect_int(at(&a, 0) * 10 + at(&a, 1), 23, "a holds 2 3 again");
a.size = 0;
push_top(&a, &b);
__expect_int(b.size, 1, "pushing from an empty stack does nothing");`, RING),
    T("rotate and rrotate in a half-full ring", `int		buf[5] = {1, 2, 3};
t_stack	s;

ring(&s, buf, 5, 3);
rotate(&s);
order(&s, 2, 3, 1, "rotate on 1 2 3");
rrotate(&s);
order(&s, 1, 2, 3, "rrotate undoes it");
rrotate(&s);
order(&s, 3, 1, 2, "rrotate again");`, RING),
  ],
  "ps:output": [
    T("do_op applies, counts and queues the operation", `int		nums[3] = {3, 1, 2};
t_ps	ps;

load(&ps, nums, 3);
do_op(&ps, PB);
do_op(&ps, RA);
__expect_int(ps.b.size, 1, "pb moved one number to b");
__expect_int(at(&ps.b, 0), 2, "the rank of 3 is on b");
__expect_int(at(&ps.a, 0), 1, "ra brought the rank of 2 up");
__expect_int(ps.counts[PB] * 10 + ps.counts[RA], 11, "one pb and one ra counted");
flush_out(&ps);
__expect_out("pb\\nra\\n", "after flush_out");
flush_out(&ps);
__expect_out("", "nothing twice");
unload(&ps);`, LOAD),
    T("ss, rr and rrr act on both stacks", `int		nums[4] = {1, 2, 3, 4};
t_ps	ps;

load(&ps, nums, 4);
do_op(&ps, PB);
do_op(&ps, PB);
do_op(&ps, SS);
__expect_int(at(&ps.a, 0) * 10 + at(&ps.b, 0), 30, "ss swapped both tops");
do_op(&ps, RR);
__expect_int(at(&ps.a, 0) * 10 + at(&ps.b, 0), 21, "rr rotated both");
do_op(&ps, RRR);
__expect_int(at(&ps.a, 0) * 10 + at(&ps.b, 0), 30, "rrr undid it");
flush_out(&ps);
__expect_out("pb\\npb\\nss\\nrr\\nrrr\\n", "the names");
unload(&ps);`, LOAD),
    T("every operation prints its own name", `int		nums[3] = {1, 2, 3};
t_ps	ps;
int		op;

load(&ps, nums, 3);
op = 0;
while (op < 11)
do_op(&ps, op++);
flush_out(&ps);
__expect_out("sa\\nsb\\nss\\npa\\npb\\nra\\nrb\\nrr\\nrra\\nrrb\\nrrr\\n", "all eleven");
unload(&ps);`, LOAD),
    T("a long run never overflows the buffer", `int		nums[3] = {1, 2, 3};
t_ps	ps;
int		i;

load(&ps, nums, 3);
i = 0;
while (i < 2000)
{
do_op(&ps, RA);
i++;
}
flush_out(&ps);
__expect_bool(1, 1, "2000 operations queued and flushed");
unload(&ps);`, LOAD, { maxSteps: 3000000, judge: (r) => ({ ok: r.out === "ra\n".repeat(2000), msgs: r.out === "ra\n".repeat(2000) ? [] : [`2000 ra should print 2000 lines of "ra"; got ${r.out.split("\n").length - 1} lines.`] }) }),
  ],
  "ps:parse_utils": [
    T("is_space knows the six spaces", `__expect_bool(is_space(' '), 1, "a space");
__expect_bool(is_space('\\t'), 1, "a tab");
__expect_bool(is_space('\\r'), 1, "a carriage return");
__expect_bool(is_space('a'), 0, "a letter");
__expect_bool(is_space('0'), 0, "a digit");`),
    T("same compares two whole strings", `__expect_bool(same("--bench", "--bench"), 1, "equal strings");
__expect_bool(same("--b", "--bench"), 0, "a shorter first string");
__expect_bool(same("ab", "a"), 0, "a longer first string");
__expect_bool(same("", ""), 1, "two empty strings");`),
    T("read_number reads an optional sign and digits", `int	v;

__expect_bool(read_number("-42", 3, &v), 1, "-42 is a number");
__expect_int(v, -42, "-42");
__expect_bool(read_number("+7", 2, &v), 1, "+7 is a number");
__expect_int(v, 7, "+7");
__expect_bool(read_number("1 2", 1, &v), 1, "only len characters are read");
__expect_int(v, 1, "the 1 before the space");`),
    T("read_number keeps to the int range and refuses junk", `int	v;

__expect_bool(read_number("2147483647", 10, &v), 1, "INT_MAX");
__expect_bool(read_number("-2147483648", 11, &v), 1, "INT_MIN");
__expect_int(v, INT_MIN, "INT_MIN");
__expect_bool(read_number("2147483648", 10, &v), 0, "INT_MAX + 1");
__expect_bool(read_number("-2147483649", 11, &v), 0, "INT_MIN - 1");
__expect_bool(read_number("99999999999999999999", 20, &v), 0, "twenty nines");
__expect_bool(read_number("+", 1, &v), 0, "a sign alone");
__expect_bool(read_number("12a", 3, &v), 0, "a letter in it");
__expect_bool(read_number("--1", 3, &v), 0, "two signs");`),
  ],
  "ps:parse": [
    T("count_words counts every number, in one or several arguments", `char	*argv[] = {"push_swap", "3 2", "  1 ", "--bench", 0};

__expect_int(count_words(4, argv), 4, "3, 2, 1 and --bench");`),
    T("flags set the strategy and --bench", `char	*argv[] = {"push_swap", "--bench", "--medium", "5", "2", 0};
int		nums[8];
t_ps	ps;

init_ps(&ps);
__expect_int(parse_args(&ps, 5, argv, nums), 2, "two numbers");
__expect_int(nums[0] * 10 + nums[1], 52, "5 then 2");
__expect_int(ps.strategy, S_MEDIUM, "--medium");
__expect_int(ps.bench, 1, "--bench");`),
    T("several numbers in one argument, adaptive by default", `char	*argv[] = {"push_swap", "4 1  3", "-2", 0};
int		nums[8];
t_ps	ps;

init_ps(&ps);
__expect_int(parse_args(&ps, 3, argv, nums), 4, "four numbers");
__expect_int(nums[0] * 1000 + nums[1] * 100 + nums[2] * 10 - nums[3], 4132, "4 1 3 -2");
__expect_int(ps.strategy, S_ADAPTIVE, "no flag: adaptive");`),
    T("errors return -1", `char	*two[] = {"push_swap", "--simple", "--complex", "1", 0};
char	*junk[] = {"push_swap", "1", "two", 0};
char	*empty[] = {"push_swap", "1", "", 0};
char	*flag[] = {"push_swap", "--fast", "1", 0};
int		nums[8];
t_ps	ps;

init_ps(&ps);
__expect_int(parse_args(&ps, 4, two, nums), -1, "two strategy flags");
init_ps(&ps);
__expect_int(parse_args(&ps, 3, junk, nums), -1, "a word");
init_ps(&ps);
__expect_int(parse_args(&ps, 3, empty, nums), -1, "an empty argument");
init_ps(&ps);
__expect_int(parse_args(&ps, 3, flag, nums), -1, "an unknown flag");`),
  ],
  "ps:msort": [
    T("sorts and counts the wrong pairs", `int		v[5] = {5, 1, 4, 2, 3};
int		tmp[5];
long	inv;

inv = 0;
msort(v, tmp, 5, &inv);
__expect_int(v[0] * 10000 + v[1] * 1000 + v[2] * 100 + v[3] * 10 + v[4], 12345, "sorted");
__expect_int(inv, 6, "pairs that were in the wrong order");`),
    T("a reversed list has every pair wrong", `int		v[6] = {6, 5, 4, 3, 2, 1};
int		tmp[6];
long	inv;

inv = 0;
msort(v, tmp, 6, &inv);
__expect_int(v[0] * 10 + v[5], 16, "sorted");
__expect_int(inv, 15, "6 numbers have 15 pairs");`),
    T("one number, or a sorted list, has no mistakes", `int		v[3] = {-3, 0, 8};
int		tmp[3];
long	inv;

inv = 0;
msort(v, tmp, 1, &inv);
msort(v, tmp, 3, &inv);
__expect_int(inv, 0, "no wrong pair");
__expect_int(v[0], -3, "first");`),
    T("has_twins finds equal neighbours", `int	a[4] = {1, 2, 2, 5};
int	b[3] = {1, 2, 3};

__expect_bool(has_twins(a, 4), 1, "1 2 2 5");
__expect_bool(has_twins(b, 3), 0, "1 2 3");
__expect_bool(has_twins(b, 1), 0, "one number");`),
  ],
  "ps:setup": [
    T("init_ps puts every field in a known state", `t_ps	ps;

init_ps(&ps);
__expect_ptr(ps.a.v, 0, "a.v");
__expect_ptr(ps.b.v, 0, "b.v");
__expect_int(ps.strategy, -1, "no strategy yet");
__expect_int(ps.bench + ps.n + ps.len, 0, "bench, n and len");
__expect_int(ps.mistakes, 0, "mistakes");
__expect_int(ps.counts[0] + ps.counts[5] + ps.counts[10], 0, "counts");`),
    T("init_stacks fills a with ranks and counts the mistakes", `int		nums[4] = {40, -5, 100, 7};
t_ps	ps;

init_ps(&ps);
__expect_bool(init_stacks(&ps, nums, 4), 1, "init_stacks succeeds");
__expect_int(at(&ps.a, 0) * 1000 + at(&ps.a, 1) * 100 + at(&ps.a, 2) * 10 + at(&ps.a, 3), 2031, "ranks 2 0 3 1");
__expect_int(ps.a.size * 10 + ps.b.size, 40, "a full, b empty");
__expect_int(ps.mistakes, 3, "wrong pairs");
__expect_int(ps.n, 4, "n");
free(ps.a.v);
free(ps.b.v);`),
    T("a duplicate is refused", `int		nums[3] = {2, 8, 2};
t_ps	ps;

init_ps(&ps);
__expect_bool(init_stacks(&ps, nums, 3), 0, "2 8 2");
free(ps.a.v);
free(ps.b.v);`),
    T("a failed malloc returns 0 and leaks nothing", `int		nums[3] = {3, 1, 2};
t_ps	ps;

init_ps(&ps);
__fail_malloc_after(2);
__expect_bool(init_stacks(&ps, nums, 3), 0, "init_stacks when the 2nd malloc fails");
__expect_fail_hit("init_stacks");
free(ps.a.v);
free(ps.b.v);`),
  ],
  "ps:helpers": [
    T("is_sorted: a ascending from the top and b empty", `int		up[3] = {1, 5, 9};
int		mixed[3] = {1, 9, 5};
t_ps	ps;

load(&ps, up, 3);
__expect_bool(is_sorted(&ps), 1, "1 5 9");
do_op(&ps, PB);
__expect_bool(is_sorted(&ps), 0, "b not empty");
unload(&ps);
load(&ps, mixed, 3);
__expect_bool(is_sorted(&ps), 0, "1 9 5");
unload(&ps);`, LOAD),
    T("index_of finds the smallest and the largest", `int		nums[5] = {30, 10, 50, 20, 40};
t_ps	ps;

load(&ps, nums, 5);
__expect_int(index_of(&ps.a, 0), 1, "the smallest is at position 1");
__expect_int(index_of(&ps.a, 1), 2, "the largest at position 2");
unload(&ps);`, LOAD),
    T("bring_top takes the shorter way, on either stack", `int		nums[6] = {1, 2, 3, 4, 5, 6};
t_ps	ps;

load(&ps, nums, 6);
bring_top(&ps, 0, 2);
__expect_int(ps.counts[RA], 2, "near the top: ra");
__expect_int(at(&ps.a, 0), 2, "position 2 is on top");
bring_top(&ps, 0, 5);
__expect_int(ps.counts[RRA], 1, "near the bottom: rra");
do_op(&ps, PB);
do_op(&ps, PB);
do_op(&ps, PB);
bring_top(&ps, 1, 2);
__expect_int(ps.counts[RRB], 1, "on b, from the bottom: rrb");
unload(&ps);`, LOAD),
    T("sort_three: at most two operations, every order", `one(1, 2, 3, "1 2 3");
one(1, 3, 2, "1 3 2");
one(2, 1, 3, "2 1 3");
one(2, 3, 1, "2 3 1");
one(3, 1, 2, "3 1 2");
one(3, 2, 1, "3 2 1");`, `${LOAD}\n\n${TOTAL}\n\n${PERM}`),
    T("sort_three on two numbers", `int		nums[2] = {2, 1};
t_ps	ps;

load(&ps, nums, 2);
sort_three(&ps);
__expect_bool(is_sorted(&ps), 1, "2 1");
__expect_int(ps.counts[SA], 1, "one sa");
unload(&ps);`, LOAD),
  ],
  "ps:strategies": [
    SORT("simple sorts 10 numbers in fewer than 60 operations", 10, "S_SIMPLE", 60),
    SORT("simple sorts 5 numbers in fewer than 12 operations", 5, "S_SIMPLE", 12, {}, "n - i"),
    SORT("complex sorts 100 numbers in fewer than 1500 operations", 100, "S_COMPLEX", 1500),
    T("adaptive picks by the disorder: below 0.2, below 0.5, or above", `int		nums[10] = {9, 0, 1, 2, 3, 4, 5, 6, 7, 8};
t_ps	ps;

${PICK(8, "S_SIMPLE", "8 wrong pairs of 45 (0.18): simple")}
${PICK(9, "S_MEDIUM", "9 of 45 (0.20): medium")}
${PICK(22, "S_MEDIUM", "22 of 45 (0.49): medium")}
${PICK(23, "S_COMPLEX", "23 of 45 (0.51): complex")}`, LOAD, { maxSteps: 3000000 }),
    T("a sorted input costs no operation", `int		nums[6] = {1, 2, 3, 4, 5, 6};
t_ps	ps;

load(&ps, nums, 6);
ps.strategy = S_COMPLEX;
run_strategy(&ps);
__expect_int(total(&ps), 0, "operations on a sorted input");
unload(&ps);`, `${LOAD}\n\n${TOTAL}`),
  ],
  "ps:medium": [
    SORT("sorts 100 numbers in fewer than 1500 operations", 100, "S_MEDIUM", 1500),
    SORT("sorts 30 reversed numbers", 30, "S_MEDIUM", 400, {}, "n - i"),
    SORT("sorts 3 numbers", 3, "S_MEDIUM", 12, {}, "n - i"),
    SORT("bonus: 100 numbers in fewer than 700 operations (excellent)", 100, "S_MEDIUM", 700, { bonus: true }),
  ],
  "ps:bench": [
    T("reports the disorder, the strategy and every count", BENCH(`ps.n = 5;
ps.mistakes = 4;
ps.strategy = S_MEDIUM;
ps.used = S_MEDIUM;
ps.counts[SA] = 1;
ps.counts[PB] = 3;
ps.counts[PA] = 3;
ps.counts[RA] = 5;`), "", { judge: benchJudge([
      [/40\.00 ?%/, "the disorder, 40.00%"],
      [/medium|chunk/i, "the strategy's name (medium)"],
      [/O\(\s*n\s*(\*|·)?\s*(√|sqrt)/i, "its complexity class, O(n*sqrt(n))"],
      [/total\D{0,12}12(?!\d)/i, "the total number of operations (12)"],
      ...counts([["sa", 1], ["sb", 0], ["ss", 0], ["pa", 3], ["pb", 3], ["ra", 5], ["rb", 0], ["rr", 0], ["rra", 0], ["rrb", 0], ["rrr", 0]]),
    ]) }),
    T("says when adaptive chose the strategy, and shows small percentages", BENCH(`ps.n = 100;
ps.mistakes = 4;
ps.strategy = S_ADAPTIVE;
ps.used = S_SIMPLE;`), "", { judge: benchJudge([
      [/0\.08 ?%/, "the disorder, 0.08% (4 of 4950 pairs)"],
      [/adaptive/i, "that the choice was adaptive"],
      [/simple|selection/i, "the strategy it chose (simple)"],
      [/O\(\s*n(\^2|²)/i, "its complexity class, O(n^2)"],
    ]) }),
    T("one number has no disorder", BENCH(`ps.n = 1;
ps.used = S_COMPLEX;
ps.strategy = S_COMPLEX;`), "", { judge: benchJudge([
      [/0\.00 ?%/, "the disorder, 0.00%"],
      [/complex|radix/i, "the strategy (complex)"],
      [/O\(\s*n\s*(\*|·)?\s*log/i, "its complexity class, O(n log n)"],
    ]) }),
  ],
};

/* ---------------- program tests: the whole push_swap ---------------- */

const OPS = new Set(["sa", "sb", "ss", "pa", "pb", "ra", "rb", "rr", "rra", "rrb", "rrr"]);
const quote = (s) => JSON.stringify(s.length > 60 ? s.slice(0, 60) + "…" : s);

// stdout as operations, or why it is not a list of them
function opsFrom(out) {
  if (!out) return { ops: [] };
  if (!out.endsWith("\n")) return { why: `Every operation ends with a newline; the output ends ${quote(out.slice(-12))}.` };
  const ops = out.slice(0, -1).split("\n");
  const bad = ops.find((o) => !OPS.has(o));
  return bad === undefined ? { ops } : { why: `The standard output holds only operations; it has ${quote(bad)}.` };
}

function sortJudge(nums, limit, alsoErr) {
  return (r) => {
    const { ops, why } = opsFrom(r.out);
    if (why) return { ok: false, msgs: [why] };
    const msgs = [];
    if (check(nums, ops) !== "OK") msgs.push(ops.length ? `KO: those ${ops.length} operations do not sort the numbers.` : "Nothing was printed, but the numbers are not sorted.");
    else if (limit && ops.length > limit) msgs.push(`Too many operations: ${ops.length}; the limit here is ${limit}.`);
    if (alsoErr) msgs.push(...alsoErr(r.err, ops.length));
    else if (r.err) msgs.push(`Nothing should go to the standard error without --bench; got ${quote(r.err)}.`);
    return { ok: !msgs.length, msgs, ops: ops.length };
  };
}

const errorJudge = (r) => {
  const ok = r.out === "" && r.err === "Error\n";
  return { ok, msgs: ok ? [] : [`Expected "Error" and a newline on the standard error, and nothing else. Standard error: ${quote(r.err)}${r.out ? `; standard output: ${quote(r.out)}` : ""}.`] };
};

const silentJudge = (r) => {
  const ok = r.out === "" && r.err === "";
  return { ok, msgs: ok ? [] : [`Nothing should be printed. Got ${quote(r.out + r.err)}.`] };
};

const words = (list) => list.join(" ").split(/\s+/).filter((w) => w && !w.startsWith("--")).map(Number);
const sorts = (name, argv, limit, extra = {}) => ({ name, argv, judge: sortJudge(words(argv), limit), ...extra });
const errs = (name, argv) => ({ name, argv, judge: errorJudge });

// the same numbers every run: a seeded shuffle, made at least half disordered
function fixed(n, seed) {
  let s = seed;
  const nums = randomNumbers(n, 100000, () => (s = (s * 48271) % 2147483647) / 2147483647);
  let wrong = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (nums[i] > nums[j]) wrong++;
  return (wrong * 2 < (n * (n - 1)) / 2 ? nums.reverse() : nums).map(String);
}
const nearly = Array.from({ length: 100 }, (_, i) => String(i % 10 === 3 ? i + 1 : i % 10 === 4 ? i - 1 : i));

TESTS_PS["ps:main"] = [
  sorts("the subject's example: 2 1 3 6 5 8", ["2", "1", "3", "6", "5", "8"], 12),
  sorts("three numbers in at most 2 operations", ["3", "2", "1"], 2),
  sorts("five numbers in at most 12", ["5", "1", "4", "2", "3"], 12),
  { name: "sorted numbers print nothing", argv: ["1", "2", "3"], judge: silentJudge },
  { name: "no arguments print nothing", argv: [], judge: silentJudge },
  sorts("numbers in one quoted argument", ["4 2 -3 1"], 0),
  errs("a word is an error", ["1", "two", "3"]),
  errs("a duplicate is an error", ["3", "2", "3"]),
  errs("a number outside int is an error", ["1", "2147483648"]),
  errs("two strategy flags are an error", ["--simple", "--complex", "2", "1"]),
  { name: "--bench reports on the standard error", argv: ["--bench", "--medium", "4", "67", "3", "87", "23"], judge: sortJudge([4, 67, 3, 87, 23], 0, (err, total) => {
    const msgs = [];
    if (!/40\.00 ?%/.test(err)) msgs.push("--bench should show the disorder, 40.00%, on the standard error.");
    if (!new RegExp(`total\\D{0,12}${total}(?!\\d)`, "i").test(err)) msgs.push(`--bench should show the total, ${total} operations.`);
    return msgs;
  }) },
  sorts("nearly sorted: 100 numbers", nearly, 2000, { maxSteps: 3000000 }),
  sorts("100 random numbers in fewer than 2000 operations", fixed(100, 42), 1999, { maxSteps: 5000000 }),
  sorts("500 random numbers in fewer than 12000 operations", fixed(500, 4242), 11999, { maxSteps: 12000000, noTrace: true }),
];

/* ---------------- exercises ---------------- */

const ex = (file, part, goal, concepts, hints, solution, more = {}) => ({ file, part, goal, concepts, hints, solution, ...more });

export const EX_PS = {
  "ps:push_swap.h": ex("push_swap.h", "files",
    "Write the header every push_swap file includes: an include guard, the system headers, a number for each operation (sa 0 to rrr 10, in the subject's order) and for each strategy (S_ADAPTIVE 0, S_SIMPLE 1, S_MEDIUM 2, S_COMPLEX 3), OUT_SIZE 4096, the types t_stack {v, cap, top, size} and t_ps {a, b, n, strategy, used, bench, mistakes, counts[11], len, out[OUT_SIZE]}, and the prototypes of the functions the files share.",
    ["include guard", "#define", "typedef struct"],
    ["Which things do two or more of your .c files need to agree on? Each of them belongs here, once.", "Wrap the file in an include guard. Inside: the two system headers, the eleven operation numbers and four strategy numbers, the buffer size, the two structures with exactly the field names given in the goal, then one prototype for each function another file calls."],
    String.raw`#ifndef PUSH_SWAP_H
# define PUSH_SWAP_H

//[[ the system headers it needs
//?? malloc, free and NULL come from stdlib.h; write from unistd.h.
# include <stdlib.h>
# include <unistd.h>
//]]

//[[ a number for each operation
//?? Number the operations in the subject's order: sa 0, sb 1, ss 2, pa 3, pb 4, ra 5, rb 6, rr 7, rra 8, rrb 9, rrr 10.
# define SA 0
# define SB 1
# define SS 2
# define {{PA 3}}
# define PB 4
# define RA 5
# define RB 6
# define RR 7
# define RRA 8
# define RRB 9
# define RRR {{10}}
//]]

//[[ the strategies and the buffer size
//?? adaptive 0, simple 1, medium 2, complex 3; the output buffer holds 4096 characters.
# define S_ADAPTIVE 0
# define S_SIMPLE 1
# define S_MEDIUM 2
# define S_COMPLEX 3

# define OUT_SIZE {{4096}}
//]]

//[[ a stack
//?? An array v of capacity cap used as a ring: top is the index of the top element, size how many elements it holds.
typedef struct s_stack
{
	int	*v;
	int	{{cap;}}
	int	top;
	int	size;
}	t_stack;
//]]

//[[ the program's state
//?? Two stacks, how many numbers there are, the strategy asked and the one used, the --bench flag, the number of wrong pairs, one counter per operation, and the output queue with its length.
typedef struct s_ps
{
	t_stack	a;
	t_stack	b;
	int		n;
	int		strategy;
	int		used;
	int		bench;
	long	mistakes;
	int		{{counts[11];}}
	int		len;
	char	{{out[OUT_SIZE];}}
}	t_ps;
//]]

//[[ the prototypes
//?? One line for each function another file calls, from parsing to the four sorts.
int		count_words(int argc, char **argv);
int		parse_args(t_ps *ps, int argc, char **argv, int *nums);
int		is_space(char c);
int		same(char *a, char *b);
int		read_number(char *s, int len, int *out);
void	init_ps(t_ps *ps);
int		init_stacks(t_ps *ps, int *nums, int n);
void	msort(int *v, int *tmp, int n, long *inv);
int		has_twins(int *sorted, int n);
int		at(t_stack *s, int i);
void	swap_top(t_stack *s);
void	push_top(t_stack *from, t_stack *to);
void	rotate(t_stack *s);
void	rrotate(t_stack *s);
void	do_op(t_ps *ps, int op);
void	flush_out(t_ps *ps);
void	print_bench(t_ps *ps);
int		is_sorted(t_ps *ps);
int		index_of(t_stack *s, int want_max);
void	bring_top(t_ps *ps, int on_b, int pos);
void	sort_three(t_ps *ps);
void	sort_simple(t_ps *ps);
void	sort_medium(t_ps *ps);
void	sort_complex(t_ps *ps);
void	run_strategy(t_ps *ps);
//]]

#endif`, { kind: "header" }),
  "ps:Makefile": ex("Makefile", "files",
    "Write push_swap's Makefile. push_swap is a program, not a library: compile each .c file to an object with cc -Wall -Wextra -Werror, link the objects into push_swap, and never relink when nothing changed. Rules: $(NAME), all, clean, fclean, re.",
    ["make", "targets", "linking"],
    ["What does make compare to decide that a file is out of date? Which files does push_swap depend on?", "List the sources by name and derive the objects from them. all depends on $(NAME); $(NAME) depends on the objects and links them with cc; a pattern rule turns each .c into its .o; add clean, fclean and re, and name the four phony rules in .PHONY."],
    String.raw`//[[ the name and the tools
//?? The program is push_swap. Compile with cc and the three warning flags, and remove files with rm -f.
NAME = push_swap

CC = cc
CFLAGS = {{-Wall -Wextra -Werror}}
RM = rm -f
//]]

//[[ the sources and their objects
//?? List every .c file by name, then derive the object names by swapping .c for .o.
SRCS = bench.c helpers.c main.c medium.c msort.c output.c \
	parse.c parse_utils.c setup.c stack.c strategies.c
OBJS = {{$(SRCS:.c=.o)}}
//]]

//[[ the default rule and the program
//?? all builds the program. The program depends on every object, so it is only linked again when one of them changed, and cc links them.
all: $(NAME)

$(NAME): $(OBJS)
	$(CC) $(CFLAGS) $(OBJS) {{-o $(NAME)}}
//]]

//[[ compiling one object
//?? Each .o is made from its .c (and the header) with the compiler and the flags.
%.o: %.c push_swap.h
	$(CC) $(CFLAGS) -c {{$<}} -o $@
//]]

//[[ cleaning up
//?? clean removes the objects, fclean also removes the program, re does fclean then all. List these rule names in .PHONY.
clean:
	$(RM) $(OBJS)

fclean: clean
	$(RM) $(NAME)

re: {{fclean all}}

.PHONY: all clean fclean re
//]]`, { kind: "make", comment: "#" }),
  "ps:stack": ex("stack.c", "psStacks",
    "Write the stacks and their moves. A stack is a ring buffer of capacity cap: position i from the top is at index (top + i) % cap. at(s, i) reads a position; swap_top, push_top(from, to), rotate (top to bottom) and rrotate (bottom to top) change it. Each costs the same whatever the size.",
    ["ring buffer", "modulo", "pointers to structs"],
    ["If the top moves instead of the elements, what does rotating cost? Where does the element under the last index live?", "Keep top and size up to date. Rotating moves the top index one step after copying the old top behind the last element; pushing takes from one ring's top and writes one step before the other's top. Wrap every index with the capacity."],
    String.raw`#include "push_swap.h"

int	at(t_stack *s, int i)
{
	//[[ position i from the top
	//?? The element i places below the top is at index top + i, wrapped with the capacity.
	return (s->v[(s->top + i) {{% s->cap}}]);
	//]]
}

void	swap_top(t_stack *s)
{
	int	first;
	int	second;
	int	tmp;

	//[[ swap the two top cells
	//?? With fewer than two elements there is nothing to do. Otherwise exchange the cell at top with the next one in the ring.
	if (s->size < 2)
		return ;
	first = s->top;
	second = {{(s->top + 1) % s->cap}};
	tmp = s->v[first];
	s->v[first] = s->v[second];
	s->v[second] = tmp;
	//]]
}

void	push_top(t_stack *from, t_stack *to)
{
	int	value;

	//[[ take the top of one ring
	//?? An empty stack gives nothing. Read its top value, move its top one step down the ring and count one element less.
	if (from->size == 0)
		return ;
	value = from->v[from->top];
	from->top = {{(from->top + 1) % from->cap}};
	from->size--;
	//]]
	//[[ put it on the other ring
	//?? Move the other stack's top one step up the ring (adding cap keeps the index positive), write the value there and count one more.
	to->top = (to->top {{- 1 + to->cap}}) % to->cap;
	to->v[to->top] = value;
	to->size++;
	//]]
}

void	rotate(t_stack *s)
{
	int	value;

	//[[ the top goes to the bottom
	//?? Copy the top value just after the last element, then move top one step down the ring.
	if (s->size < 2)
		return ;
	value = s->v[s->top];
	s->v[({{s->top + s->size}}) % s->cap] = value;
	s->top = (s->top + 1) % s->cap;
	//]]
}

void	rrotate(t_stack *s)
{
	int	value;

	//[[ the bottom comes to the top
	//?? Read the last element, move top one step up the ring, and write the value there.
	if (s->size < 2)
		return ;
	value = s->v[(s->top + s->size - 1) % s->cap];
	s->top = ({{s->top - 1 + s->cap}}) % s->cap;
	s->v[s->top] = value;
	//]]
}`),
  "ps:output": ex("output.c", "psStacks",
    "do_op(ps, op) applies one of the eleven operations, counts it in ps->counts[op] and queues its name and a newline in ps->out (ps->len characters so far). flush_out(ps) writes what is queued with one write and empties the queue. Flush before the buffer would overflow.",
    ["buffered output", "write", "dispatch"],
    ["Printing 6,000 operations one write at a time is slow. Where could the names wait, and when must they leave?", "One function changes the stacks for each code (ss, rr and rrr change both). The names fit side by side in one string, three characters each. Before adding a name, make sure four more characters fit; if not, flush."],
    String.raw`#include "push_swap.h"

static void	apply(t_ps *ps, int op)
{
	//[[ apply the operation to the stacks
	//?? Swaps, pushes (pa moves b's top to a), rotations and reverse rotations. ss, rr and rrr act on both stacks.
	if (op == SA || op == SS)
		swap_top(&ps->a);
	if (op == SB || op == SS)
		swap_top(&ps->b);
	if (op == PA)
		push_top({{&ps->b, &ps->a}});
	if (op == PB)
		push_top(&ps->a, &ps->b);
	if (op == RA || op == RR)
		rotate(&ps->a);
	if (op == RB || op == RR)
		rotate(&ps->b);
	if (op == RRA || op == RRR)
		rrotate(&ps->a);
	if (op == RRB || op == RRR)
		rrotate(&ps->b);
	//]]
}

void	flush_out(t_ps *ps)
{
	//[[ write what is queued
	//?? If anything is queued, write it all to the standard output, then empty the queue.
	if (ps->len > 0)
		{{write(1, ps->out, ps->len)}};
	ps->len = 0;
	//]]
}

void	do_op(t_ps *ps, int op)
{
	char	*names;
	int		len;
	int		k;

	//[[ the names, and this name's length
	//?? All names sit in one string, three characters each: two letters, three from rra on.
	names = "sa sb ss pa pb ra rb rr rrarrbrrr";
	len = 2;
	if (op >= {{RRA}})
		len = 3;
	//]]
	//[[ apply, count, make room
	//?? Apply the operation, add one to its counter, and flush first if four more characters would not fit.
	apply(ps, op);
	{{ps->counts[op]++}};
	if (ps->len + 4 > OUT_SIZE)
		flush_out(ps);
	//]]
	//[[ queue the name and a newline
	//?? Copy the name's characters into the queue, then a newline.
	k = 0;
	while (k < len)
	{
		ps->out[ps->len++] = {{names[op * 3 + k]}};
		k++;
	}
	ps->out[ps->len++] = '\n';
	//]]
}`),
  "ps:parse_utils": ex("parse_utils.c", "psInput",
    "Three helpers for reading the input. is_space(c): a space, or any of \\t to \\r. same(a, b): 1 when two strings are equal. read_number(s, len, out): read exactly len characters as an optional sign and digits; store it and return 1, or return 0 if it is not an int.",
    ["strings", "int range", "long"],
    ["How can you tell that 2147483648 does not fit, before it has already overflowed?", "Build the value in a long, digit by digit, and stop as soon as the signed value leaves the int range. A sign alone, or any character that is not a digit, is not a number."],
    String.raw`#include "push_swap.h"

int	is_space(char c)
{
	//[[ which characters are spaces
	//?? A space, or any character from '\t' to '\r'.
	return (c == ' ' || (c >= '\t' && c <= {{'\r'}}));
	//]]
}

int	same(char *a, char *b)
{
	int	i;

	//[[ compare up to the end
	//?? Walk while both strings agree, then check that both ended there.
	i = 0;
	while (a[i] && {{a[i] == b[i]}})
		i++;
	return (a[i] == b[i]);
	//]]
}

int	read_number(char *s, int len, int *out)
{
	long	value;
	int		sign;
	int		i;

	//[[ an optional sign
	//?? Remember a '-', skip one sign, and refuse a sign with nothing after it.
	sign = 1;
	if (s[0] == '-')
		sign = -1;
	i = (s[0] == '+' || s[0] == '-');
	if ({{i == len}})
		return (0);
	//]]
	//[[ digits within the int range
	//?? Add digits to a long, refusing anything else and any value outside int, then store the signed result.
	value = 0;
	while (i < len)
	{
		if (s[i] < '0' || s[i] > '9')
			return (0);
		value = {{value * 10}} + (s[i] - '0');
		if (value * sign > 2147483647 || value * sign < {{-2147483648}})
			return (0);
		i++;
	}
	*out = (int)(value * sign);
	return (1);
	//]]
}`),
  "ps:parse": ex("parse.c", "psInput",
    "count_words(argc, argv) says how many numbers there could be. parse_args(ps, argc, argv, nums) reads the flags (--simple, --medium, --complex, --adaptive and --bench; at most one strategy) and the numbers, one per argument or several in a quoted one. It fills nums and returns how many there are, or -1 on an error; an empty argument is an error. Without a strategy flag, ps->strategy becomes S_ADAPTIVE.",
    ["argv", "parsing", "error paths"],
    ["An argument can be a flag, one number, or several numbers in quotes. In which order should you check?", "For each argument: try it as a flag first; otherwise walk its words, reading each with read_number, and remember whether it had any. init_ps leaves strategy at -1, so a second strategy flag is easy to notice."],
    String.raw`#include "push_swap.h"

int	count_words(int argc, char **argv)
{
	int	count;
	int	i;
	int	j;

	//[[ count the words of every argument
	//?? A word starts at a non-space character that is first or follows a space.
	count = 0;
	i = 1;
	while (i < argc)
	{
		j = 0;
		while (argv[i][j])
		{
			if (!is_space(argv[i][j]) && (j == 0 || {{is_space(argv[i][j - 1])}}))
				count++;
			j++;
		}
		i++;
	}
	return (count);
	//]]
}

static int	take_flag(t_ps *ps, char *s)
{
	int	pick;

	//[[ --bench
	//?? --bench turns the report on and is a flag.
	if (same(s, "--bench"))
	{
		{{ps->bench = 1;}}
		return (1);
	}
	//]]
	//[[ which strategy
	//?? Match the four strategy flags; anything else is not a flag.
	pick = -1;
	if (same(s, "--simple"))
		pick = S_SIMPLE;
	else if (same(s, "--medium"))
		pick = S_MEDIUM;
	else if (same(s, "--complex"))
		pick = S_COMPLEX;
	else if (same(s, "--adaptive"))
		pick = {{S_ADAPTIVE}};
	if (pick < 0)
		return (0);
	//]]
	//[[ only one strategy
	//?? If a strategy was already chosen, that is an error; otherwise remember this one.
	if (ps->strategy >= 0)
		return ({{-1}});
	ps->strategy = pick;
	return (1);
	//]]
}

static int	read_words(char *s, int *nums, int *n)
{
	int	len;
	int	found;

	//[[ each word of the argument
	//?? Skip spaces, measure the next word, read it into nums, and remember that something was found.
	found = 0;
	while (*s)
	{
		while (*s && is_space(*s))
			s++;
		len = 0;
		while (s[len] && !is_space(s[len]))
			len++;
		if (len && !{{read_number(s, len, &nums[*n])}})
			return (0);
		if (len)
			(*n)++;
		found += len;
		s += len;
	}
	return (found > 0);
	//]]
}

int	parse_args(t_ps *ps, int argc, char **argv, int *nums)
{
	int	n;
	int	i;
	int	flag;

	//[[ flags first, otherwise numbers
	//?? For each argument: a flag, or else its words. Either kind of error returns -1.
	n = 0;
	i = 1;
	while (i < argc)
	{
		flag = take_flag(ps, argv[i]);
		if ({{flag < 0}})
			return (-1);
		if (!flag && !read_words(argv[i], nums, &n))
			return (-1);
		i++;
	}
	//]]
	//[[ the default strategy, and the count
	//?? Without a flag the strategy is adaptive. Return how many numbers were read.
	if (ps->strategy < 0)
		ps->strategy = {{S_ADAPTIVE}};
	return (n);
	//]]
}`),
  "ps:msort": ex("msort.c", "psInput",
    "msort(v, tmp, n, inv) sorts v with a merge sort, using tmp as scratch space, and adds to *inv the number of pairs that were in the wrong order: the disorder needs it. has_twins(sorted, n) is 1 when two neighbours are equal.",
    ["merge sort", "recursion", "inversions"],
    ["While merging two sorted halves, what do you learn when the right one goes first?", "Every number still waiting in the left half is bigger than the one you take from the right, so each forms a wrong pair with it. Sort the halves first, then merge them through tmp and copy back."],
    String.raw`#include "push_swap.h"

static void	merge(int *v, int *tmp, int n, long *inv)
{
	int	half;
	int	i;
	int	j;
	int	k;

	//[[ one finger per half
	//?? The left half starts at 0, the right one in the middle.
	half = n / 2;
	i = 0;
	{{j = half}};
	k = 0;
	//]]
	//[[ take the smaller, counting mistakes
	//?? While both halves have numbers, copy the smaller into tmp. Taking from the right means every number left on the left was after it wrongly.
	while (i < half && j < n)
	{
		if (v[j] < v[i])
		{
			{{*inv += half - i;}}
			tmp[k++] = v[j++];
		}
		else
			tmp[k++] = v[i++];
	}
	//]]
	//[[ the leftovers, then copy back
	//?? Copy what remains of either half, then copy tmp back over v.
	while (i < half)
		tmp[k++] = v[i++];
	while (j < n)
		tmp[k++] = v[j++];
	while ({{--k >= 0}})
		v[k] = tmp[k];
	//]]
}

void	msort(int *v, int *tmp, int n, long *inv)
{
	//[[ split, sort both halves, merge
	//?? One number is sorted. Otherwise sort each half the same way, then merge them.
	if (n < 2)
		return ;
	msort(v, tmp, n / 2, inv);
	msort({{v + n / 2}}, tmp, n - n / 2, inv);
	merge(v, tmp, n, inv);
	//]]
}

int	has_twins(int *sorted, int n)
{
	int	i;

	//[[ neighbours in sorted order
	//?? After sorting, equal numbers are side by side.
	i = 1;
	while (i < n)
	{
		if (sorted[i] == {{sorted[i - 1]}})
			return (1);
		i++;
	}
	return (0);
	//]]
}`),
  "ps:setup": ex("setup.c", "psInput",
    "init_ps(ps) puts every field in a known state (strategy -1 until a flag picks one). init_stacks(ps, nums, n) puts the ranks of the numbers (0 to n - 1) in stack a, the first number on top, with b empty, and sets n and mistakes. It returns 0 on a duplicate or a failed malloc; the caller then frees a.v and b.v.",
    ["ranks", "binary search", "malloc"],
    ["The order of the numbers matters, not their values. How could you turn -5, 40, 7 into 0, 2, 1?", "Sort a copy (msort also counts the mistakes), refuse equal neighbours, then look up each number's position in the sorted copy. Free the copy on every path."],
    String.raw`#include "push_swap.h"

void	init_ps(t_ps *ps)
{
	int	i;

	//[[ everything starts empty
	//?? No arrays, no numbers, no strategy yet (-1), no bench, nothing queued and every counter at 0.
	ps->a.v = NULL;
	ps->b.v = NULL;
	ps->n = 0;
	ps->strategy = {{-1}};
	ps->used = S_ADAPTIVE;
	ps->bench = 0;
	ps->mistakes = 0;
	ps->len = 0;
	i = 0;
	while (i < 11)
		ps->counts[i++] = 0;
	//]]
}

static void	set_stack(t_stack *s, int cap, int size)
{
	//[[ set a ring's fields
	//?? Capacity cap, the top at index 0, size elements.
	s->cap = cap;
	s->top = {{0}};
	s->size = size;
	//]]
}

static int	drop(int *sorted)
{
	//[[ free and fail
	//?? Free the scratch copy and return 0, so a caller can return it directly.
	free(sorted);
	return (0);
	//]]
}

static int	rank_of(int *sorted, int n, int value)
{
	int	lo;
	int	hi;
	int	mid;

	//[[ binary search for the rank
	//?? Halve the range until one place is left: that index is the value's rank.
	lo = 0;
	hi = n - 1;
	while (lo < hi)
	{
		mid = (lo + hi) / 2;
		if ({{sorted[mid] < value}})
			{{lo = mid + 1}};
		else
			hi = mid;
	}
	return (lo);
	//]]
}

int	init_stacks(t_ps *ps, int *nums, int n)
{
	int	*sorted;
	int	i;

	//[[ room for the copy and both stacks
	//?? One block for the sorted copy and the merge's scratch space, then one array for each stack.
	sorted = malloc(sizeof(int) * {{n * 2}});
	ps->a.v = malloc(sizeof(int) * n);
	ps->b.v = malloc(sizeof(int) * n);
	if (!sorted || !ps->a.v || !ps->b.v)
		return (drop(sorted));
	//]]
	//[[ sort a copy, refusing duplicates
	//?? Copy the numbers, sort them while counting mistakes, and fail on two equal neighbours.
	i = -1;
	while (++i < n)
		sorted[i] = nums[i];
	{{msort(sorted, sorted + n, n, &ps->mistakes)}};
	if (has_twins(sorted, n))
		return (drop(sorted));
	//]]
	//[[ the ranks go into a
	//?? Put each number's rank in a, set up both rings, remember n and free the copy.
	i = -1;
	while (++i < n)
		ps->a.v[i] = {{rank_of(sorted, n, nums[i])}};
	set_stack(&ps->a, n, n);
	set_stack(&ps->b, n, 0);
	ps->n = n;
	free(sorted);
	return (1);
	//]]
}`),
  "ps:helpers": ex("helpers.c", "psSort",
    "is_sorted(ps): a is ascending from the top and b is empty. index_of(s, want_max): the position of the smallest (0) or largest (1) number. bring_top(ps, on_b, pos): rotate a (0) or b (1) the shorter way until position pos is on top. sort_three(ps): sort a when it holds two or three numbers, with at most two operations.",
    ["rotations", "cases"],
    ["From position 7 of 8, how many ra does it take, and how many rra? For three numbers, how many orders are there?", "Rotate forwards when pos is in the first half, backwards otherwise. The codes for b come right after those for a. With three numbers, first move the largest to the bottom, then swap the first two if needed."],
    String.raw`#include "push_swap.h"

int	is_sorted(t_ps *ps)
{
	int	i;

	//[[ b empty and a ascending
	//?? Sorted means nothing in b and no element of a larger than the one below it.
	if (ps->b.size)
		return (0);
	i = 1;
	while (i < ps->a.size)
	{
		if ({{at(&ps->a, i - 1) > at(&ps->a, i)}})
			return (0);
		i++;
	}
	return (1);
	//]]
}

int	index_of(t_stack *s, int want_max)
{
	int	best;
	int	i;

	//[[ keep the best position
	//?? Walk the stack, remembering the position of the largest (or smallest) value seen.
	best = 0;
	i = 1;
	while (i < s->size)
	{
		if ((want_max && {{at(s, i) > at(s, best)}})
			|| (!want_max && at(s, i) < at(s, best)))
			best = i;
		i++;
	}
	return (best);
	//]]
}

void	bring_top(t_ps *ps, int on_b, int pos)
{
	t_stack	*s;

	//[[ which stack
	//?? Work on a, or on b when on_b is 1.
	s = &ps->a;
	if (on_b)
		s = {{&ps->b}};
	//]]
	//[[ rotate the shorter way
	//?? In the top half, rotate pos times; otherwise reverse rotate size minus pos times. The codes for b follow those for a.
	if (pos <= {{s->size / 2}})
	{
		while (pos-- > 0)
			do_op(ps, RA + on_b);
	}
	else
	{
		pos = s->size - pos;
		while (pos-- > 0)
			do_op(ps, {{RRA + on_b}});
	}
	//]]
}

void	sort_three(t_ps *ps)
{
	int	x;
	int	y;
	int	z;

	//[[ two numbers
	//?? Two numbers need one swap at most; only three go further.
	if (ps->a.size == 2 && at(&ps->a, 0) > at(&ps->a, 1))
		do_op(ps, SA);
	if (ps->a.size != 3)
		return ;
	//]]
	//[[ three numbers
	//?? Move the largest to the bottom with one rotation, then swap the top two if they are in the wrong order.
	x = at(&ps->a, 0);
	y = at(&ps->a, 1);
	z = at(&ps->a, 2);
	if ({{x > y && x > z}})
		do_op(ps, RA);
	else if (y > x && y > z)
		do_op(ps, RRA);
	if (at(&ps->a, 0) > at(&ps->a, 1))
		do_op(ps, SA);
	//]]
}`),
  "ps:strategies": ex("strategies.c", "psSort",
    "sort_simple: selection sort, O(n²). sort_complex: binary radix sort on the ranks, O(n log n). run_strategy(ps) picks one when ps->strategy is S_ADAPTIVE (disorder below 0.2: simple; below 0.5: medium; otherwise complex), stores it in ps->used and does nothing more on a sorted input.",
    ["selection sort", "radix sort", "bits"],
    ["Ranks go from 0 to n - 1. If you sort them by their last bit, then the next one, keeping the order among equals, what happens?", "Simple: send the smallest of a to b until three remain, sort those, bring b back. Complex: for each bit, push the numbers with a 0 to b and rotate past those with a 1, then push everything back. Compare the disorder with whole numbers: mistakes times 5 against the number of pairs."],
    String.raw`#include "push_swap.h"

void	sort_simple(t_ps *ps)
{
	//[[ send the smallest to b until three remain
	//?? Bring the smallest of a to the top and push it.
	while (ps->a.size > 3)
	{
		bring_top(ps, 0, {{index_of(&ps->a, 0)}});
		do_op(ps, PB);
	}
	//]]
	//[[ sort three, bring b back
	//?? The last three are sorted in place, then b returns in order.
	sort_three(ps);
	while ({{ps->b.size}})
		do_op(ps, PA);
	//]]
}

void	sort_complex(t_ps *ps)
{
	int	bit;
	int	count;

	//[[ one pass per bit
	//?? While some rank still has bits left: for each element of a, keep it (rotate) if the bit is 1, push it to b if 0, then push all back.
	bit = 0;
	while (({{(ps->n - 1) >> bit}}) && !is_sorted(ps))
	{
		count = ps->a.size;
		while (count-- > 0)
		{
			if ({{(at(&ps->a, 0) >> bit) & 1}})
				do_op(ps, RA);
			else
				do_op(ps, PB);
		}
		while (ps->b.size)
			do_op(ps, PA);
		bit++;
	}
	//]]
}

static int	pick(t_ps *ps)
{
	long	pairs;

	//[[ the thresholds, without floats
	//?? Compare mistakes with the number of pairs: below a fifth, simple; below a half, medium; else complex. Five numbers or fewer: simple.
	pairs = (long)ps->n * (ps->n - 1) / 2;
	if (ps->n <= 5 || {{ps->mistakes * 5 < pairs}})
		return (S_SIMPLE);
	if (ps->mistakes * 2 < pairs)
		return (S_MEDIUM);
	return (S_COMPLEX);
	//]]
}

void	run_strategy(t_ps *ps)
{
	//[[ choose
	//?? Use the strategy asked for, or pick one when adaptive.
	ps->used = ps->strategy;
	if (ps->used == {{S_ADAPTIVE}})
		ps->used = pick(ps);
	//]]
	//[[ run it, unless sorted
	//?? A sorted input needs nothing; otherwise call the chosen sort.
	if ({{is_sorted(ps)}})
		return ;
	if (ps->used == S_SIMPLE)
		sort_simple(ps);
	else if (ps->used == S_MEDIUM)
		sort_medium(ps);
	else
		sort_complex(ps);
	//]]
}`),
  "ps:medium": ex("medium.c", "psSort",
    "sort_medium(ps): a chunk sort, O(n√n). Ranks in a window that slides up as numbers leave a go to b; the rest of a rotates past. Then bring the largest of b back each time, by the shorter rotation. The subject's goal for 100 numbers: under 2000 operations, and under 700 is excellent.",
    ["chunk sort", "square root", "greedy"],
    ["Moving the largest number out of b one by one is cheap only if it is near one end. How could you arrange b while filling it?", "Let a window of about 1.5 times the square root of n cover the next ranks. Push a rank inside it to b; if it is among the lowest of the window, also rotate b so it sinks. Then empty b from the largest down."],
    String.raw`#include "push_swap.h"

static int	chunk_size(int n)
{
	int	root;

	//[[ about 1.5 times the square root
	//?? Find the whole square root of n, then multiply by three halves.
	root = 1;
	while ({{(root + 1) * (root + 1) <= n}})
		root++;
	return (root * 3 / 2);
	//]]
}

static void	push_chunks(t_ps *ps)
{
	int	chunk;
	int	pushed;
	int	r;

	//[[ the window's width
	//?? Size the window from n; nothing is pushed yet.
	chunk = {{chunk_size(ps->n)}};
	pushed = 0;
	//]]
	//[[ push inside the window, rotate past the rest
	//?? If the top rank is inside the window, push it to b, and sink the lowest ones to b's bottom; otherwise rotate a.
	while (ps->a.size > 0)
	{
		r = at(&ps->a, 0);
		if ({{r <= pushed + chunk}})
		{
			do_op(ps, PB);
			if ({{r <= pushed && ps->b.size > 1}})
				do_op(ps, RB);
			pushed++;
		}
		else
			do_op(ps, RA);
	}
	//]]
}

void	sort_medium(t_ps *ps)
{
	//[[ fill b, then the largest comes back first
	//?? After the chunks, repeatedly bring b's largest to its top and push it back to a.
	push_chunks(ps);
	while (ps->b.size > 0)
	{
		bring_top(ps, 1, {{index_of(&ps->b, 1)}});
		do_op(ps, PA);
	}
	//]]
}`),
  "ps:bench": ex("bench.c", "psMain",
    "print_bench(ps) writes a report to the standard error: the disorder (wrong pairs out of n(n - 1)/2, a percentage with two decimals), the strategy and its complexity class (say when adaptive chose it), the total number of operations, and the count of each of the eleven.",
    ["standard error", "integer arithmetic", "formatting"],
    ["How can you print 40.00% with whole numbers only?", "Work in hundredths of a percent: mistakes times 10000 divided by the pairs, rounded. Print the part before and after the point, padding with a zero. Lines such as \"[bench] disorder: 40.00%\" and \"sa: 1 sb: 0 …\" do the job."],
    String.raw`#include "push_swap.h"

static void	put_str(char *s)
{
	int	len;

	//[[ write the whole string
	//?? Measure it, then write it to the standard error.
	len = 0;
	while (s[len])
		len++;
	write({{2}}, s, len);
	//]]
}

static void	put_nbr(long n)
{
	char	c;

	//[[ higher digits first
	//?? Print n / 10 first when there is more than one digit, then the last digit.
	if (n >= 10)
		put_nbr({{n / 10}});
	c = '0' + {{n % 10}};
	write(2, &c, 1);
	//]]
}

static void	put_disorder(t_ps *ps)
{
	long	pairs;
	long	hundredths;

	//[[ hundredths of a percent
	//?? Mistakes over pairs, times 10000, rounded to the nearest; 0 when there are no pairs.
	pairs = (long)ps->n * (ps->n - 1) / 2;
	hundredths = 0;
	if (pairs > 0)
		hundredths = (ps->mistakes * {{10000}} + pairs / 2) / pairs;
	//]]
	//[[ print with two decimals
	//?? The whole part, a point, two digits, and the start of the strategy line.
	put_str("[bench] disorder: ");
	put_nbr(hundredths / 100);
	put_str(".");
	if ({{hundredths % 100 < 10}})
		put_str("0");
	put_nbr(hundredths % 100);
	put_str("%\n[bench] strategy: ");
	if (ps->strategy == S_ADAPTIVE)
		put_str("adaptive, chose ");
	//]]
}

static char	*strategy_name(int s)
{
	//[[ name and complexity class
	//?? One text per strategy, with its class.
	if (s == S_SIMPLE)
		return ("simple (selection sort), O(n^2)");
	if (s == S_MEDIUM)
		return ({{"medium (chunk sort), O(n*sqrt(n))"}});
	return ("complex (binary radix sort), O(n log n)");
	//]]
}

void	print_bench(t_ps *ps)
{
	char	*names;
	long	total;
	int		op;

	//[[ the strategy and the total
	//?? Report the disorder and strategy, then add up the eleven counters.
	put_disorder(ps);
	put_str(strategy_name(ps->used));
	names = "sa sb ss pa pb ra rb rr rrarrbrrr";
	total = 0;
	op = -1;
	while (++op < 11)
		{{total += ps->counts[op];}}
	put_str("\n[bench] total_ops: ");
	put_nbr(total);
	//]]
	//[[ each operation's count
	//?? For each operation, its name and its count, then a newline.
	put_str("\n[bench]");
	op = -1;
	while (++op < 11)
	{
		write(2, " ", 1);
		write(2, {{names + op * 3}}, 2 + (op >= RRA));
		put_str(": ");
		put_nbr(ps->counts[op]);
	}
	put_str("\n");
	//]]
}`),
  "ps:main": ex("main.c", "psMain",
    "main ties it together. No numbers, or numbers already sorted, print nothing. An invalid input prints \"Error\" and a newline on the standard error and exits with 1. Otherwise sort, print the operations, and with --bench, report after sorting. Free everything on every path.",
    ["argc and argv", "exit status", "cleanup"],
    ["List what can go wrong, in the order it can happen. What has been allocated at each of those moments?", "Initialise, allocate room for the numbers, parse, build the stacks, run the strategy, flush the output, then the report. One helper that frees and prints Error keeps every failure path the same."],
    String.raw`#include "push_swap.h"

static void	free_ps(t_ps *ps)
{
	//[[ free both stacks
	//?? Free both arrays and forget them.
	free(ps->a.v);
	free(ps->b.v);
	ps->a.v = NULL;
	ps->b.v = NULL;
	//]]
}

static int	fail(t_ps *ps, int *nums)
{
	//[[ clean up and report
	//?? Free the numbers and the stacks, write Error on the standard error and return the failure status.
	free(nums);
	free_ps(ps);
	write({{2}}, "Error\n", 6);
	return (1);
	//]]
}

int	main(int argc, char **argv)
{
	t_ps	ps;
	int		*nums;
	int		n;

	//[[ nothing to do without arguments
	//?? With no arguments there is nothing to print.
	if (argc < 2)
		return (0);
	//]]
	//[[ room for every number
	//?? Initialise the state and allocate one int per word, plus one.
	init_ps(&ps);
	nums = malloc(sizeof(int) * ({{count_words(argc, argv) + 1}}));
	if (!nums)
		return (fail(&ps, nums));
	//]]
	//[[ parse, then build the stacks
	//?? Read the input; build the stacks when there are numbers. Either failure ends with Error.
	n = parse_args(&ps, argc, argv, nums);
	if (n < 0 || (n > 0 && !{{init_stacks(&ps, nums, n)}}))
		return (fail(&ps, nums));
	//]]
	//[[ sort, print, report
	//?? Sort, flush the queued operations, report if asked, and free everything.
	free(nums);
	if (n > 0)
		{{run_strategy(&ps);}}
	flush_out(&ps);
	if (ps.bench && n > 0)
		{{print_bench(&ps);}}
	free_ps(&ps);
	return (0);
	//]]
}`, { fns: ["main"] }),
};
// each file defines the catalog functions that point at it
for (const [id, e] of Object.entries(EX_PS)) if (!e.kind && !e.fns) e.fns = Object.keys(CATALOG_PS).filter((n) => CATALOG_PS[n].ex === id);

import test from "node:test";
import assert from "node:assert/strict";
import { parse, CSyntaxError } from "../src/parser.js";
import { run } from "../src/interp.js";
import { buildFlow } from "../src/flow.js";
import { checkFunction, normCheck } from "../src/checks.js";
import { TESTS, LIST_PRELUDE } from "../src/libft.js";
import { SAMPLES } from "../src/samples.js";

const exec = (src, opts) => run(parse(src, { prelude: /t_list/.test(src) ? LIST_PRELUDE : "" }), opts);
const out = (body) => exec(`int main(void) { ${body} return 0; }`).stdout;

test("integer semantics follow C on a 64-bit target", () => {
  assert.equal(out(`printf("%d %d", -7 / 2, -7 % 2);`), "-3 -1");
  assert.equal(out(`printf("%d", -1 < 1u);`), "0");
  assert.equal(out(`printf("%d", (char)200);`), "-56");
  assert.equal(out(`unsigned char c = 255; c++; printf("%d", c);`), "0");
  assert.equal(out(`printf("%zu %zu", sizeof(int), sizeof(char *));`), "4 8");
  assert.equal(out(`size_t n = 0; n--; printf("%lu", n);`), "18446744073709551615");
  assert.equal(out(`int a[4] = {1, 2}; printf("%d%d%d%d %zu", a[0], a[1], a[2], a[3], sizeof a);`), "1200 16");
  assert.equal(out(`printf("[%5d|%-3s|%c|%x]", 42, "ab", 'z', 255);`), "[   42|ab |z|ff]");
});

test("pointers, structs and function pointers", () => {
  assert.equal(out(`char s[] = "abc"; char *p = s; p += 2; printf("%c %ld", *p, p - s);`), "c 2");
  const r = exec(`
    char up(unsigned int i, char c) { return c - 32 + i * 0; }
    char *map(const char *s, char (*f)(unsigned int, char)) {
      char *r = malloc(4); int i = 0;
      while (s[i]) { r[i] = f(i, s[i]); i++; }
      r[i] = 0; return r;
    }
    int main(void) { char *x = map("abc", up); printf("%s", x); free(x); return 0; }`);
  assert.equal(r.error, null);
  assert.equal(r.stdout, "ABC");
  assert.equal(exec(`
    int main(void) { t_list a; t_list b; a.next = &b; b.next = 0; b.content = "hi";
      printf("%s", (char *)a.next->content); return 0; }`).stdout, "hi");
});

test("catches the classic memory bugs", () => {
  const kind = (body) => { const r = exec(`int main(void) { ${body} return 0; }`); return r.error && r.error.kind; };
  assert.equal(kind(`char *p = malloc(3); p[3] = 'x'; free(p);`), "heap-overflow");
  assert.equal(kind(`int *p = 0; *p = 1;`), "null");
  assert.equal(kind(`char *s = "abc"; s[0] = 'x';`), "rodata");
  assert.equal(kind(`char *p = malloc(2); free(p); p[0] = 'a';`), "uaf");
  assert.equal(kind(`char *p = malloc(2); free(p); free(p);`), "free");
  assert.equal(kind(`int i; if (i) i = 1;`), "uninit");
  assert.equal(kind(`int a[2]; a[2] = 1;`), "overflow");
  assert.equal(kind(`int i = 0; while (i < 3) { }`), "timeout");
  assert.equal(kind(`int x = 1 / (1 - 1);`), "div0");
  const leak = exec(`int main(void) { char *p = malloc(5); p = 0; return 0; }`);
  assert.equal(leak.leaks.length, 1);
  assert.equal(leak.leaks[0].size, 5);
  const dangling = exec(`int *f(void) { int x = 4; return &x; } int main(void) { int *p = f(); return *p; }`);
  assert.equal(dangling.error.kind, "dangling");
});

test("syntax errors carry a line number", () => {
  assert.throws(() => parse("int main(void)\n{\n\tint i\n\treturn 0;\n}"), (e) => e instanceof CSyntaxError && e.line === 4);
  assert.throws(() => parse("int main(void) { switch (1) {} }"), /switch/);
  assert.throws(() => parse("#define SQ(x) ((x) * (x))\nint main(void) { return SQ(2); }"), /macros with arguments/);
});

test("float and double follow C: arithmetic, comparisons, casts, sizes", () => {
  assert.equal(out(`float f = (float)1 / 4; double d = 7 / 2; printf("%.2f %.1f %d", f, d, (int)(f * 10));`), "0.25 3.0 2");
  assert.equal(out(`double d = 0.2; float f = 0.2f; printf("%d %d %d", d >= 0.2, f == 0.2, (double)1 / 5 < 0.5);`), "1 0 1");
  assert.equal(out(`printf("%zu %zu %zu", sizeof(float), sizeof(double), sizeof 1.5);`), "4 8 8");
  assert.equal(out(`float t = 16777216.0f; t += 1; printf("%.0f %.0f", t, 1e3 + .5 * 2);`), "16777216 1001");
  assert.equal(out(`double x = -2.5; double y = -x; y++; printf("%.1f %d %d", y, (int)x, !0.0);`), "3.5 -2 1");
  const r = exec(`typedef struct s_ps { float disorder; double ratio; } t_ps;
    static float half(int a) { return a / 2.0f; }
    int main(void) { t_ps p; p.disorder = half(5); p.ratio = p.disorder * 2; printf("%.2f %.2f %f", p.disorder, p.ratio, 0.5); return 0; }`);
  assert.equal(r.stdout, "2.50 5.00 0.500000");
  assert.equal(exec(`int main(void) { double d; return d > 1; }`).error.kind, "uninit");
});

test("enum, stdbool and EXIT_SUCCESS", () => {
  const r = exec(`#include <stdbool.h>
    #include <stdlib.h>
    typedef enum e_mode { SIMPLE, MEDIUM = 5, COMPLEX, } t_mode;
    enum e_flag { BENCH = 1 << 2 };
    int main(void) { t_mode m = COMPLEX; enum e_flag f = BENCH; bool on = 7; bool off = false;
      printf("%d %d %d %d %d %zu", m, f, on, off == false, true, sizeof(t_mode)); return (EXIT_SUCCESS); }`);
  assert.equal(r.stdout, "6 4 1 1 1 4");
});

test("samples run as documented", () => {
  const by = Object.fromEntries(SAMPLES.map((s) => [s.id, exec(s.code)]));
  assert.equal(by.strlen.stdout, "3\n");
  assert.equal(by.memmove.stdout, "ababab\n");
  assert.equal(by.strdup.error.kind, "heap-overflow");
  assert.equal(by.split.stdout, "[ab]\n[cd]\n[e]\n");
  assert.equal(by.split.leaks.length, 0);
  assert.equal(by.lists.stdout, "one\ntwo\nthree\n");
  for (const r of Object.values(by)) assert.ok(r.steps.length > 1);
});

test("trace snapshots describe frames, blocks and pointer targets", () => {
  const r = exec(SAMPLES.find((s) => s.id === "strlen").code);
  const inLoop = r.steps.find((s) => s.fn === "ft_strlen" && s.kind === "cond");
  const s = inLoop.frames.at(-1).vars.find((v) => v.name === "s");
  assert.equal(s.kind, "ptr");
  const lit = inLoop.blocks.find((b) => b.id === s.target.block);
  assert.equal(lit.kind, "rodata");
  assert.deepEqual(lit.cells.map((c) => c.text), ["h", "i", "!", "\\0"]);
});

const REF = `
size_t ft_strlen(const char *s) { size_t i = 0; while (s[i]) i++; return i; }
int ft_isalpha(int c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'); }
void *ft_memset(void *s, int c, size_t n) { unsigned char *p = s; size_t i = 0; while (i < n) p[i++] = (unsigned char)c; return s; }
void *ft_memmove(void *d, const void *s, size_t n) { unsigned char *a = d; const unsigned char *b = s;
  if (a == b || !n) return d; if (a > b) { while (n--) a[n] = b[n]; } else { size_t i = 0; while (i < n) { a[i] = b[i]; i++; } } return d; }
char *ft_strdup(const char *s) { char *d = malloc(ft_strlen(s) + 1); size_t i = 0; if (!d) return NULL; while (s[i]) { d[i] = s[i]; i++; } d[i] = 0; return d; }
static size_t wc(char const *s, char c) { size_t n = 0; while (*s) { if (*s != c && (s[1] == c || !s[1])) n++; s++; } return n; }
char **ft_split(char const *s, char c) { char **w = malloc(sizeof(char *) * (wc(s, c) + 1)); size_t k = 0, l;
  if (!w) return NULL;
  while (*s) { l = 0; while (s[l] && s[l] != c) l++; if (l) { w[k] = malloc(l + 1); if (!w[k]) { while (k > 0) free(w[--k]); free(w); return NULL; }
    for (size_t j = 0; j < l; j++) w[k][j] = s[j]; w[k++][l] = 0; } s += l + (s[l] != 0); }
  w[k] = NULL; return w; }
t_list *ft_lstnew(void *c) { t_list *n = malloc(sizeof(t_list)); if (!n) return 0; n->content = c; n->next = 0; return n; }
`;

test("a correct libft passes the walkthrough tests", () => {
  for (const fn of ["ft_isalpha", "ft_strlen", "ft_memset", "ft_memmove", "ft_strdup", "ft_split", "ft_lstnew"]) {
    for (const t of TESTS[fn]) {
      const r = exec(REF + "\n" + t.code, { trace: false });
      assert.equal(r.error, null, `${fn} / ${t.name}: ${r.error && r.error.msg}`);
      assert.ok(r.expects.length > 0 && r.expects.every((e) => e.ok), `${fn} / ${t.name}: ${r.expects.filter((e) => !e.ok).map((e) => e.msg)}`);
      assert.equal(r.leaks.length, 0, `${fn} / ${t.name} leaks`);
    }
  }
});

test("static checks: prototype, forbidden calls, Norm", () => {
  const src = "int\tft_isalpha(char c)\n{\n\tint\tx = 0;\n\tfor (x = 0; x < 1; x++)\n\t\t;\n\treturn (isalpha(c));\n}\n";
  const p = parse(src);
  const f = p.items[0];
  const c = checkFunction(p, f);
  assert.equal(c.protoOk, false);
  assert.deepEqual(c.forbidden.map((x) => x.name), ["isalpha"]);
  const norm = normCheck(p, src).map((n) => n.msg).join(" ");
  assert.match(norm, /for loops are forbidden/);
  assert.match(norm, /initialised on the same line/);
});

test("flowchart has a back edge for every loop", () => {
  const p = parse(SAMPLES.find((s) => s.id === "memmove").code);
  const fl = buildFlow(p.items.find((it) => it.name === "ft_memmove"));
  const rows = new Map(fl.nodes.map((n) => [n.id, n.row]));
  assert.ok(fl.edges.some((e) => rows.get(e.to) < rows.get(e.from)));
  assert.ok(fl.edges.some((e) => e.label === "false"));
});

/* ---------------- project headers and whole-file linking ---------------- */

import { assemble, compile } from "../src/program.js";

test("#include \"x.h\" splices a project header", () => {
  const p = parse('#include "a.h"\nint\tmain(void)\n{\n\treturn (X);\n}\n', { files: { "a.h": "#define X 7\nint\tf(void);\n" } });
  assert.ok(p.items.some((it) => it.k === "proto" && it.name === "f"));
  assert.equal(run(p).exitCode, 7);
});

test("an include guard stops a second copy", () => {
  const h = "#ifndef A_H\n# define A_H\ntypedef struct s_a\n{\n\tint\tv;\n}\tt_a;\n#endif\n";
  const p = parse('#include "a.h"\n#include "a.h"\nint\tmain(void)\n{\n\tt_a\ta;\n\n\ta.v = 3;\n\treturn (a.v);\n}\n', { files: { "a.h": h } });
  assert.equal(run(p).exitCode, 3);
});

test("a missing project header is a compile error, system headers are ignored", () => {
  assert.throws(() => parse('#include "nope.h"\n', { files: {} }), /nope\.h: file not found/);
  assert.doesNotThrow(() => parse('#include <stdlib.h>\n#include "nope.h"\n'));
});

test("-D BUFFER_SIZE beats the header's default", () => {
  const h = "# ifndef BUFFER_SIZE\n#  define BUFFER_SIZE 42\n# endif\n";
  const p = parse('#include "g.h"\nint\tmain(void)\n{\n\treturn (BUFFER_SIZE);\n}\n', { files: { "g.h": h }, defines: { BUFFER_SIZE: "3" } });
  assert.equal(run(p).exitCode, 3);
});

test("linked files keep their own static helpers", () => {
  const unit = "static int\thelper(void)\n{\n\treturn (2);\n}\n\nint\tft_isdigit(int c)\n{\n\treturn (helper() + c * 0);\n}\n";
  const code = "static int\thelper(void)\n{\n\treturn (1);\n}\n\nint\tmain(void)\n{\n\treturn (helper() + ft_isdigit(0));\n}\n";
  const a = assemble({ code, library: (n) => (n === "ft_isdigit" ? { code: unit, from: "reference", unit: "ft_isdigit" } : null) });
  assert.equal(run(compile(a)).exitCode, 3);
});

test("a file that defines several functions is linked once", () => {
  const unit = "int\tft_isalpha(int c)\n{\n\treturn (c > 0);\n}\n\nint\tft_isdigit(int c)\n{\n\treturn (c > 1);\n}\n";
  const code = "int\tmain(void)\n{\n\treturn (ft_isalpha(5) + ft_isdigit(5));\n}\n";
  const a = assemble({ code, library: (n) => ({ code: unit, from: "reference", unit: "both" }) });
  assert.equal(a.src.split("int\tft_isalpha").length, 2);
  assert.equal(run(compile(a)).exitCode, 2);
});

test("assemble passes project files to the parser", () => {
  const a = assemble({ code: '#include "libft.h"\nint\tmain(void)\n{\n\treturn (LIMIT);\n}\n', files: { "libft.h": "#define LIMIT 9\n" } });
  assert.equal(run(compile(a)).exitCode, 9);
});

test("main gets the program's arguments, writable like on a real machine", () => {
  const src = "#include <unistd.h>\n\nint\tmain(int argc, char **argv)\n{\n\targv[1][0] = 'X';\n\twrite(1, argv[1], 3);\n\twrite(1, argv[2], 1);\n\treturn (argc + (argv[3] == 0));\n}\n";
  const r = run(parse(src), { argv: ["abc", "d"] });
  assert.equal(r.stdout, "Xbcd");
  assert.equal(r.exitCode, 4);
  // no arguments: argc is 1 and argv[1] is the NULL that ends the array
  assert.equal(run(parse("int\tmain(int argc, char **argv)\n{\n\treturn (argc + (argv[1] == 0));\n}\n")).exitCode, 2);
});

test("compound literals and backslash line continuations, as in flood_fill", () => {
  const src = "typedef struct s_p\n{\n\tint\tx;\n\tint\ty;\n}\tt_p;\n\nint\tf(t_p p)\n{\n\treturn (p.x * 10 + \\\n\t\tp.y);\n}\n\nint\tmain(void)\n{\n\tint\ts;\n\tint\ti;\n\n\ts = 0;\n\ti = 0;\n\twhile (i < 2)\n\t{\n\t\ts += f((t_p){i + 5, 6});\n\t\ti++;\n\t}\n\treturn (s);\n}\n";
  assert.equal(run(parse(src)).exitCode, 56 + 66);
});

test("__expect_alloc checks that a pointer is a malloc block of exactly that size", () => {
  const r = exec(`int main(void) {
    char *a = malloc(4); char *b = malloc(10); char *n = 0;
    __expect_alloc(a, 4, "a"); __expect_alloc(b, 4, "b"); __expect_alloc(b + 1, 9, "inside b"); __expect_alloc(n, 1, "null");
    free(a); free(b); return 0; }`);
  assert.deepEqual(r.expects.map((x) => x.ok), [true, false, false, false]);
  assert.match(r.expects[1].msg, /b: malloc'd 10 bytes, expected exactly 4/);
  assert.match(r.expects[2].msg, /not the start of a malloc block/);
  assert.match(r.expects[3].msg, /null: got NULL/);
});

test("write(2, ...) goes to stderr, apart from the standard output", () => {
  const r = exec(`#include <unistd.h>\nint main(void) { write(1, "out\\n", 4); write(2, "Error\\n", 6); return 0; }`);
  assert.equal(r.stdout, "out\n");
  assert.equal(r.stderr, "Error\n");
});

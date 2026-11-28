import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { headerTests, makeTests, makeDryRun } from "../src/projectfiles.js";

const fixture = (f) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");
const runAll = (tests, text) => tests.map((t) => ({ name: t.name, bonus: !!t.bonus, ...t.run(text) }));
const failing = (rs) => rs.filter((r) => !r.ok && !r.bonus).map((r) => `${r.name}: ${r.msgs.join(" ")}`);

test("the author's libft.h passes every header check", () => {
  assert.deepEqual(failing(runAll(headerTests("libft.h"), fixture("libft.h"))), []);
});

test("a missing prototype is named", () => {
  const text = fixture("libft.h").replace(/^size_t\t+ft_strlen\(const char \*s\);\n/m, "");
  const r = runAll(headerTests("libft.h"), text).find((x) => /prototype/.test(x.name));
  assert.equal(r.ok, false);
  assert.match(r.msgs.join(" "), /ft_strlen/);
});

test("a prototype that differs from the subject is shown with both versions", () => {
  const text = fixture("libft.h").replace("unsigned int\tft_lstsize(t_list *lst);", "int\t\t\t\tft_lstsize(t_list *lst);");
  const r = runAll(headerTests("libft.h"), text).find((x) => /prototype/.test(x.name));
  assert.equal(r.ok, false);
  assert.match(r.msgs.join(" "), /should be unsigned int ft_lstsize\(t_list \*lst\)/);
});

test("the guard must be named after the file", () => {
  const text = fixture("libft.h").replace(/LIBFT_H/g, "LIBFT");
  const r = runAll(headerTests("libft.h"), text).find((x) => /guard/.test(x.name));
  assert.equal(r.ok, false);
  assert.match(r.msgs.join(" "), /LIBFT_H/);
});

test("directives inside the guard are indented", () => {
  const text = fixture("libft.h").replace("# include <stddef.h>", "#include <stddef.h>");
  const r = runAll(headerTests("libft.h"), text).find((x) => /indent/.test(x.name));
  assert.equal(r.ok, false);
});

test("a header with a function body fails", () => {
  const text = fixture("libft.h").replace("#endif", "int\tft_x(void)\n{\n\treturn (0);\n}\n\n#endif");
  assert.ok(runAll(headerTests("libft.h"), text).some((x) => !x.ok && /bod/.test(x.name)));
});

test("the author's Makefiles pass every Makefile check", () => {
  assert.deepEqual(failing(runAll(makeTests("libft:Makefile"), fixture("libft.Makefile"))), []);
  assert.deepEqual(failing(runAll(makeTests("ft_printf:Makefile"), fixture("ft_printf.Makefile"))), []);
});

test("wildcards are refused", () => {
  const text = fixture("libft.Makefile").replace(/SRCS = [^]*?\n\n/, "SRCS = $(wildcard ft_*.c)\n\n");
  assert.ok(runAll(makeTests("libft:Makefile"), text).some((x) => !x.ok && /wildcard/.test(x.name)));
});

test("a phony library rule relinks", () => {
  const text = fixture("libft.Makefile").replace(".PHONY: all clean fclean re", ".PHONY: all clean fclean re $(NAME)");
  assert.ok(runAll(makeTests("libft:Makefile"), text).some((x) => !x.ok && /relink/.test(x.name)));
});

test("missing flags are reported", () => {
  const text = fixture("libft.Makefile").replace("CFLAGS = -Wall -Wextra -Werror", "CFLAGS = -Wall");
  const r = runAll(makeTests("libft:Makefile"), text).find((x) => /Werror/.test(x.name));
  assert.equal(r.ok, false);
  assert.match(r.msgs.join(" "), /-Wextra/);
});

test("the dry run shows what make would print", () => {
  const out = makeDryRun("libft:Makefile", fixture("libft.Makefile"));
  assert.match(out, /^\$ make\ncc -Wall -Wextra -Werror -c ft_isalpha\.c -o ft_isalpha\.o/);
  assert.match(out, /ar rcs libft\.a/);
  assert.match(out, /make: Nothing to be done for 'all'\./);
});

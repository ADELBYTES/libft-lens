import test from "node:test";
import assert from "node:assert/strict";
import { planImport, wanted } from "../src/importer.js";
import { PACKS } from "../src/exercises.js";
import { fileOf } from "../src/project.js";

const folder = (names, prefix = "proj/") => names.map((name) => ({ path: prefix + name, name, text: `// ${name}\n` }));

test("a libft folder maps every file, and stray files are listed, not imported", () => {
  const names = PACKS.libft.order.map(fileOf);
  const p = planImport([...folder(names), ...folder(["main.c", "test.h"])]);
  assert.equal(p.pack, "libft");
  assert.equal(p.matches.length, 45);
  assert.deepEqual(p.missing, []);
  assert.deepEqual(p.ignored.map((x) => x.path).sort(), ["proj/main.c", "proj/test.h"]);
  assert.ok(p.matches.some((m) => m.id === "libft:Makefile" && m.file === "Makefile"));
});

test("ft_printf with a libft inside: the printf files win, the libft copy is ignored", () => {
  const p = planImport([...folder(["ft_printf.h", "ft_printf.c", "ft_print_hex.c", "Makefile"]), ...folder(["libft.h", "ft_strlen.c", "Makefile"], "proj/libft/")]);
  assert.equal(p.pack, "ft_printf");
  assert.ok(p.matches.find((m) => m.file === "Makefile").path === "proj/Makefile", "the top-level Makefile");
  assert.deepEqual(p.missing.sort(), ["ft_print_chars.c", "ft_print_numbers.c"]);
  assert.ok(p.ignored.some((x) => x.path === "proj/libft/Makefile" && /another copy/.test(x.why)));
});

test("get_next_line: the bonus utils file is explained", () => {
  const p = planImport(folder(["get_next_line.h", "get_next_line.c", "get_next_line_utils.c", "get_next_line_bonus.h", "get_next_line_bonus.c", "get_next_line_utils_bonus.c"]));
  assert.equal(p.pack, "get_next_line");
  assert.equal(p.matches.length, 5);
  assert.match(p.ignored[0].why, /same as get_next_line_utils/);
});

test("push_swap: its files by name, even with a libft inside", () => {
  const p = planImport([...folder(["push_swap.h", "Makefile", "main.c", "stack.c", "sort.c"]), ...folder(["libft.h", "ft_strlen.c"], "proj/libft/")]);
  assert.equal(p.pack, "push_swap");
  assert.deepEqual(p.matches.map((m) => m.file).sort(), ["Makefile", "main.c", "push_swap.h", "stack.c"]);
  assert.ok(p.missing.includes("parse.c"));
  assert.ok(p.ignored.some((x) => x.path === "proj/sort.c"));
});

test("a folder without a project header is refused", () => {
  assert.match(planImport(folder(["main.c", "test.h"])).error, /No libft\.h, ft_printf\.h, get_next_line\.h or push_swap\.h/);
  assert.ok(wanted("a.c") && wanted("x.h") && wanted("Makefile") && !wanted("a.out") && !wanted("README.md"));
});

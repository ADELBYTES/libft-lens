// A student's own push_swap folder, whatever its files are called: built from
// main the way a linker would, run on the program tests, checked file by file.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { linkFolder, folderJob, folderChecks, relocate } from "../src/folder.js";
import { compile } from "../src/program.js";
import { run } from "../src/interp.js";
import { summarize } from "../src/worker.js";
import { testsOf, finishResult } from "../src/project.js";
import { planImport } from "../src/importer.js";

const DIR = fileURLToPath(new URL("../projects/push_swap/", import.meta.url));
const ref = (f) => readFileSync(DIR + f, "utf8");

// the reference, laid out the way many students do: sources in src/ with their
// own names, the header in includes/, objects in obj/, a libft and a bonus checker
function studentFolder() {
  const rename = { "stack.c": "src/ring.c", "output.c": "src/ops.c", "parse_utils.c": "src/utils.c", "parse.c": "src/args.c", "msort.c": "src/merge.c", "setup.c": "src/init.c", "helpers.c": "src/moves.c", "strategies.c": "src/sorts.c", "medium.c": "src/chunks.c", "bench.c": "src/report.c", "main.c": "src/push_swap.c" };
  const files = Object.entries(rename).map(([from, to]) => ({ path: "ps/" + to, text: ref(from).replace('#include "push_swap.h"', '#include "../includes/push_swap.h"') }));
  const at = (p) => files.find((f) => f.path === "ps/src/" + p);
  // the disorder thresholds with floats, as most students write them
  at("sorts.c").text = at("sorts.c").text.replace("ps->mistakes * 5 < pairs", "(float)ps->mistakes / pairs < 0.2f").replace("ps->mistakes * 2 < pairs", "(double)ps->mistakes / pairs < 0.5");
  // a static helper whose name another file also uses (sorts.c has a static pick)
  at("chunks.c").text = at("chunks.c").text.replace("return (root * 3 / 2);", "return (pick(root));").replace("static int\tchunk_size", "static int\tpick(int root)\n{\n\treturn (root * 3 / 2);\n}\n\nstatic int\tchunk_size");
  files.push(
    { path: "ps/includes/push_swap.h", text: ref("push_swap.h") },
    { path: "ps/Makefile", text: MAKEFILE },
    { path: "ps/libft/libft.h", text: "#ifndef LIBFT_H\n# define LIBFT_H\nint\tft_isdigit(int c);\n#endif\n" },
    { path: "ps/libft/ft_isdigit.c", text: '#include "libft.h"\n\nint\tft_isdigit(int c)\n{\n\treturn (c >= \'0\' && c <= \'9\');\n}\n' },
    { path: "ps/libft/Makefile", text: "NAME = libft.a\nall: $(NAME)\n$(NAME):\n\tar rcs $(NAME)\n" },
    { path: "ps/bonus/checker_bonus.c", text: '#include "../includes/push_swap.h"\n\nint\tmain(void)\n{\n\treturn (0);\n}\n' },
  );
  return files.map((f) => ({ ...f, name: f.path.split("/").pop() }));
}

const MAKEFILE = `NAME = push_swap
CC = cc
CFLAGS = -Wall -Wextra -Werror -I includes
SRC_DIR = src
OBJ_DIR = obj
SRCS = ring.c ops.c utils.c args.c merge.c init.c moves.c sorts.c chunks.c report.c push_swap.c
OBJS = $(addprefix $(OBJ_DIR)/, $(SRCS:.c=.o))

all: $(NAME)

$(NAME): $(OBJS)
\t$(CC) $(CFLAGS) $(OBJS) -o $(NAME)

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c includes/push_swap.h | $(OBJ_DIR)
\t$(CC) $(CFLAGS) -c $< -o $@

$(OBJ_DIR):
\tmkdir -p $(OBJ_DIR)

clean:
\trm -rf $(OBJ_DIR)

fclean: clean
\trm -f $(NAME)

re: fclean all

.PHONY: all clean fclean re
`;

const runTest = (link, t) => {
  const job = folderJob(link, t);
  const r = finishResult(t, summarize(run(compile(job), { trace: false, quietFiles: ["lib"], argv: job.argv, maxSteps: job.maxSteps })));
  return { ...r, msgs: r.msgs.map((m) => relocate(link, m)) };
};

test("the program is main and what it uses: the checker and unused files stay out", () => {
  const link = linkFolder(studentFolder());
  assert.equal(link.error, undefined);
  assert.equal(link.main.path, "ps/src/push_swap.c");
  assert.equal(link.linked.length, 11);
  assert.deepEqual(link.left.map((f) => f.path).sort(), ["ps/bonus/checker_bonus.c", "ps/libft/ft_isdigit.c"]);
  assert.deepEqual(link.missing, []);
});

test("the student's program passes the main.c program tests, floats and same-name statics included", () => {
  const link = linkFolder(studentFolder());
  for (const t of testsOf("ps:main").filter((x) => !/500/.test(x.name))) {
    const r = runTest(link, t);
    assert.ok(r.ok, `${t.name}: ${r.msgs.join(" | ")}`);
  }
});

test("a function nobody defines is named once, before anything runs", () => {
  const link = linkFolder(studentFolder().filter((f) => !f.path.endsWith("moves.c")));
  assert.deepEqual(link.missing.map((m) => m.name).sort(), ["bring_top", "index_of", "is_sorted", "sort_three"]);
  assert.match(link.missing[0].where, /^src\/\w+\.c$/);
});

test("messages point at the student's file and line, not at the joined source", () => {
  const files = studentFolder();
  files.find((f) => f.path.endsWith("ring.c")).text = files.find((f) => f.path.endsWith("ring.c")).text.replace("int\tat(t_stack *s, int i)\n{", "int\tat(t_stack *s, int i)\n{\n\tswitch (i) { }");
  const link = linkFolder(files);
  const err = folderChecks(link).compile;
  assert.match(err, /^src\/ring\.c, line 19: switch is not supported/);
});

test("checks per file: the Makefile with its own layout, forbidden calls, the Norm", () => {
  const files = studentFolder();
  const report = files.find((f) => f.path.endsWith("report.c"));
  report.text = report.text.replace("#include \"../includes/push_swap.h\"", "#include \"../includes/push_swap.h\"\n#include <stdio.h>").replace("\tput_str(\"\\n\");\n}", "\tput_str(\"\\n\");\n\tprintf(\"done\");\n}");
  const c = folderChecks(linkFolder(files));
  assert.equal(c.compile, null);
  const fails = c.make.filter((m) => !m.ok).map((m) => `${m.name}: ${m.msgs.join(" ")}`);
  assert.deepEqual(fails, [], "the Makefile passes every check");
  const rep = c.files.find((f) => f.path === "src/report.c");
  assert.ok(rep.rules.some((x) => /printf\(\).*not allowed/.test(x.msg)), JSON.stringify(rep.rules));
  assert.ok(c.files.filter((f) => f.path !== "src/report.c").every((f) => !f.rules.length && !f.cc.length), JSON.stringify(c.files.map((f) => [f.path, f.rules, f.cc])));
});

test("the loader knows a push_swap folder by its Makefile, even with a libft inside", () => {
  const files = studentFolder().filter((f) => !f.path.endsWith("push_swap.h")).concat({ path: "ps/includes/ps.h", name: "ps.h", text: ref("push_swap.h") });
  const p = planImport(files);
  assert.equal(p.pack, "push_swap");
  assert.ok(p.whole && p.whole.linked.length >= 11);
});

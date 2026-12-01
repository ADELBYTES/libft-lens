import test from "node:test";
import assert from "node:assert/strict";
import { parseMakefile, expandVars, simulate } from "../src/make.js";

const SRCS = ["ft_isalpha.c", "ft_isdigit.c", "ft_strlen.c"];
const LIBFT = `NAME = libft.a

CC = cc
CFLAGS = -Wall -Wextra -Werror
AR = ar
ARFLAGS = rcs
RM = rm -f

SRCS = ft_isalpha.c ft_isdigit.c \\
	ft_strlen.c

OBJS = $(SRCS:.c=.o)

all: $(NAME)

$(NAME): $(OBJS)
	$(AR) $(ARFLAGS) $(NAME) $(OBJS)

%.o: %.c libft.h
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	$(RM) $(OBJS)

fclean: clean
	$(RM) $(NAME)

re: fclean all

.PHONY: all clean fclean re
`;

const sources = () => new Map([...SRCS, "libft.h", "Makefile"].map((f) => [f, 1]));

test("make builds every object, then the library", () => {
  const mf = parseMakefile(LIBFT);
  assert.deepEqual(mf.errors, []);
  const r = simulate(mf, undefined, sources());
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.commands, [
    "cc -Wall -Wextra -Werror -c ft_isalpha.c -o ft_isalpha.o",
    "cc -Wall -Wextra -Werror -c ft_isdigit.c -o ft_isdigit.o",
    "cc -Wall -Wextra -Werror -c ft_strlen.c -o ft_strlen.o",
    "ar rcs libft.a ft_isalpha.o ft_isdigit.o ft_strlen.o",
  ]);
});

test("a second make does nothing: no relink", () => {
  const mf = parseMakefile(LIBFT);
  const files = sources();
  simulate(mf, "all", files);
  assert.deepEqual(simulate(mf, "all", files).commands, []);
});

test("clean removes the objects, fclean the library too, re rebuilds", () => {
  const mf = parseMakefile(LIBFT);
  const files = sources();
  simulate(mf, "all", files);
  simulate(mf, "clean", files);
  assert.ok(![...files.keys()].some((f) => f.endsWith(".o")));
  assert.ok(files.has("libft.a"));
  simulate(mf, "all", files);
  simulate(mf, "fclean", files);
  assert.ok(!files.has("libft.a") && ![...files.keys()].some((f) => f.endsWith(".o")));
  const re = simulate(mf, "re", files);
  assert.equal(re.commands.at(-1), "ar rcs libft.a ft_isalpha.o ft_isdigit.o ft_strlen.o");
});

test("variables: substitution references, +=, ?=, := and automatic variables", () => {
  const mf = parseMakefile("A = x.c y.c\nA += z.c\nB ?= keep\nB ?= lost\nC := $(A:.c=.o)\n# a comment\nD = $(patsubst %.c,%.o,$(A))\n");
  assert.equal(expandVars("$(C)", mf.vars), "x.o y.o z.o");
  assert.equal(expandVars("$(B)", mf.vars), "keep");
  assert.equal(expandVars("$(D)", mf.vars), "x.o y.o z.o");
  assert.equal(expandVars("$@ <- $< $^ $$HOME", mf.vars, { "@": "t", "<": "a", "^": "a b" }), "t <- a a b $HOME");
});

test("a recipe indented with spaces is a missing separator, like make says", () => {
  const mf = parseMakefile("all:\n    echo hi\n");
  assert.match(mf.errors[0].msg, /missing separator/);
  assert.equal(mf.errors[0].line, 2);
});

test("a target with no rule is reported", () => {
  const r = simulate(parseMakefile("all: nothere.o\n"), "all", new Map());
  assert.match(r.errors[0], /No rule to make target 'nothere.o'/);
});

test("make's built-in rule turns x.c into x.o; order-only folders and rm -r work", () => {
  const files = new Map(["src/a.c", "src/b.c"].map((f) => [f, 1]));
  const mf = parseMakefile("NAME = prog\nOBJS = src/a.o src/b.o\nall: $(NAME)\n$(NAME): $(OBJS)\n\t$(CC) $(OBJS) -o $(NAME)\nclean:\n\trm -f $(OBJS)\n");
  const r = simulate(mf, "all", files);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.commands, ["cc -c -o src/a.o src/a.c", "cc -c -o src/b.o src/b.c", "cc src/a.o src/b.o -o prog"]);
  const dirs = parseMakefile("all: obj/a.o\nobj/%.o: %.c | obj\n\tcc -c $< -o $@\nobj:\n\tmkdir -p obj\nclean:\n\trm -rf obj\n");
  const f2 = new Map([["a.c", 1]]);
  assert.deepEqual(simulate(dirs, "all", f2).commands, ["mkdir -p obj", "cc -c a.c -o obj/a.o"]);
  assert.deepEqual(simulate(dirs, "all", f2).commands, [], "the folder never forces a rebuild");
  simulate(dirs, "clean", f2);
  assert.deepEqual([...f2.keys()], ["a.c"]);
});

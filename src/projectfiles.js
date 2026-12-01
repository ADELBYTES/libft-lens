// Checks for the files around the C code: each project's header and Makefile.
// They run without the interpreter. Every check returns { ok, msgs }, like a
// test, so the Tests pane can show them the same way.

import { parse } from "./parser.js";
import { sameType, typeName } from "./types.js";
import { CATALOG } from "./libft.js";
import { expectedType } from "./checks.js";
import { parseMakefile, expandVars, simulate } from "./make.js";

const GNL_FIELDS = ["buffer", "line", "start", "end", "length", "capacity"];
const libftFiles = (parts) => () => Object.keys(CATALOG).filter((n) => CATALOG[n].pack === "libft" && parts.includes(CATALOG[n].part)).map((n) => n + ".c");

// the names and numbers the built-in push_swap files rely on
const PS_DEFINES = { SA: 0, SB: 1, SS: 2, PA: 3, PB: 4, RA: 5, RB: 6, RR: 7, RRA: 8, RRB: 9, RRR: 10, S_ADAPTIVE: 0, S_SIMPLE: 1, S_MEDIUM: 2, S_COMPLEX: 3, OUT_SIZE: 4096 };
const PS_SOURCES = ["stack.c", "output.c", "parse_utils.c", "parse.c", "msort.c", "setup.c", "helpers.c", "strategies.c", "medium.c", "bench.c", "main.c"];

export const PROJECT_FILES = {
  "ps:push_swap.h": { kind: "header", pack: "push_swap", file: "push_swap.h", protos: "the project's prototype", types: { t_stack: ["v", "cap", "top", "size"], t_ps: ["a", "b", "n", "strategy", "used", "bench", "mistakes", "counts", "len", "out"] }, defines: PS_DEFINES },
  "ps:Makefile": { kind: "make", pack: "push_swap", file: "Makefile", name: "push_swap", header: "push_swap.h", program: true, sources: () => PS_SOURCES },
  "libft.h": { kind: "header", pack: "libft", file: "libft.h", types: { t_list: ["content", "next"] } },
  "ft_printf.h": { kind: "header", pack: "ft_printf", file: "ft_printf.h", types: {} },
  "get_next_line.h": { kind: "header", pack: "get_next_line", file: "get_next_line.h", types: { t_gnl: GNL_FIELDS } },
  "get_next_line_bonus.h": { kind: "header", pack: "get_next_line", file: "get_next_line_bonus.h", types: { t_gnl: [...GNL_FIELDS, "fd", "next"] } },
  "libft:Makefile": { kind: "make", pack: "libft", file: "Makefile", name: "libft.a", header: "libft.h", sources: libftFiles([1, 2]), bonus: libftFiles([3]) },
  "ft_printf:Makefile": { kind: "make", pack: "ft_printf", file: "Makefile", name: "libftprintf.a", header: "ft_printf.h", sources: () => ["ft_printf.c", "ft_print_chars.c", "ft_print_numbers.c", "ft_print_hex.c"] },
};

const ok = (cond, msgs) => ({ ok: !!cond, msgs: cond ? [] : msgs });
const words = (s) => s.trim().split(/\s+/).filter(Boolean);

/* ---------------- headers ---------------- */

// comments become spaces, so line numbers and columns stay where they were
const noComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/\/\/[^\n]*/g, "");
const guardName = (file) => file.toUpperCase().replace(/[^A-Z0-9]/g, "_");

function parsed(text) {
  try { return { program: parse(text, { files: {} }) }; }
  catch (e) { return { error: `line ${e.line}: ${e.message}` }; }
}

export function headerTests(id) {
  const spec = PROJECT_FILES[id];
  const fns = () => Object.keys(CATALOG).filter((n) => CATALOG[n].pack === spec.pack);
  const want = guardName(spec.file);
  const compiled = (text, check) => { const p = parsed(text); return p.error ? { ok: false, msgs: [`It does not compile, ${p.error}`] } : check(p.program); };
  return [
    { name: `is protected by an include guard (${want})`, run(text) {
      const lines = noComments(text).split("\n").map((l, k) => ({ l: l.trim(), k: k + 1 })).filter((x) => x.l);
      const [a, b] = lines, z = lines[lines.length - 1];
      const m1 = a && /^#\s*ifndef\s+(\w+)$/.exec(a.l), m2 = b && /^#\s*define\s+(\w+)$/.exec(b.l);
      if (!m1 || !m2 || m1[1] !== m2[1] || !/^#\s*endif\b/.test(z.l)) return ok(false, [`Wrap the whole file in #ifndef ${want}, # define ${want} … #endif, so including it twice is harmless.`]);
      return ok(m1[1] === want, [`The guard is called ${m1[1]}; the Norm expects ${want}, the file name in capitals.`]);
    } },
    { name: "indents preprocessor lines inside #if blocks", run(text) {
      const msgs = [];
      let depth = 0;
      noComments(text).split("\n").forEach((l, k) => {
        const m = /^#(\s*)(\w+)/.exec(l);
        if (!m) return;
        const kw = m[2], closes = ["endif", "else", "elif"].includes(kw);
        const want = closes ? depth - 1 : depth;
        if (m[1].length !== want || /\t/.test(m[1])) msgs.push(`Line ${k + 1}: write #${" ".repeat(Math.max(0, want))}${kw} (one space per #if level).`);
        if (kw === "endif") depth--;
        if (["if", "ifdef", "ifndef"].includes(kw)) depth++;
      });
      return ok(!msgs.length, msgs.slice(0, 4));
    } },
    { name: `declares every function with ${spec.protos || "the subject's prototype"}`, run(text) {
      return compiled(text, (program) => {
        const protos = new Map(program.items.filter((it) => it.k === "proto").map((p) => [p.name, p]));
        const missing = fns().filter((n) => !protos.has(n));
        const wrong = fns().filter((n) => protos.has(n) && !sameType(expectedType(n), protos.get(n).type));
        const msgs = [];
        if (missing.length) msgs.push(`Missing: ${missing.join(", ")}.`);
        for (const n of wrong) msgs.push(`${typeName(protos.get(n).type, n)} should be ${CATALOG[n].proto.replace(/;$/, "")}.`);
        return ok(!msgs.length, msgs);
      });
    } },
    { name: "only declares: no function bodies, no variables", run(text) {
      return compiled(text, (program) => {
        const bad = program.items.filter((it) => it.k === "func" || it.k === "global");
        return ok(!bad.length, bad.map((it) => `Line ${it.line}: ${it.name} is ${it.k === "func" ? "a function body; put it in a .c file" : "a variable; headers only declare"}.`));
      });
    } },
    { name: Object.keys(spec.types).length ? `defines ${Object.keys(spec.types).join(", ")}` : "defines the types it uses", run(text) {
      return compiled(text, (program) => {
        const msgs = [];
        for (const [t, fields] of Object.entries(spec.types)) {
          const ty = program.typedefs.get(t);
          if (!ty || ty.k !== "struct") { msgs.push(`typedef struct … ${t}; is missing.`); continue; }
          const have = new Set(ty.fields.map((f) => f.name));
          const lack = fields.filter((f) => !have.has(f));
          if (lack.length) msgs.push(`${t} needs the fields ${lack.join(", ")}.`);
        }
        return ok(!msgs.length, msgs);
      });
    } },
    ...(spec.defines ? [{ name: "#defines the operation and strategy numbers, and OUT_SIZE", run(text) {
      const code = noComments(text);
      const msgs = [];
      for (const [name, value] of Object.entries(spec.defines)) {
        const m = new RegExp(`^#[ \\t]*define[ \\t]+${name}[ \\t]+(\\S+)`, "m").exec(code);
        if (!m) msgs.push(`# define ${name} ${value} is missing.`);
        else if (m[1] !== String(value)) msgs.push(`${name} is ${m[1]}; the other files expect ${value}.`);
      }
      return ok(!msgs.length, msgs.slice(0, 5));
    } }] : []),
    { name: "follows the Norm's layout", run(text) {
      const msgs = [];
      text.split("\n").forEach((l, k) => {
        const width = l.replace(/\t/g, "    ").length;
        if (width > 80) msgs.push(`Line ${k + 1} is ${width} columns long; the Norm allows 80.`);
        if (/^ +\S/.test(l) && !/^\s*\*/.test(l)) msgs.push(`Line ${k + 1}: indent with tabs, not spaces.`);
        const m = /^[A-Za-z_][\w \t*]*?([ \t]+)\**(\w+)\(/.exec(l);
        if (m && !m[1].includes("\t") && !/^\s*#/.test(l)) msgs.push(`Line ${k + 1}: separate the return type from ${m[2]} with tabs.`);
      });
      return ok(!msgs.length, msgs.slice(0, 4));
    } },
  ];
}

/* ---------------- Makefiles ---------------- */

function makeEnv(spec, extra = []) {
  return new Map([...spec.sources(), ...(spec.bonus ? spec.bonus() : []), spec.header, "Makefile", ...(spec.extra || []), ...extra].map((f) => [f, 1]));
}

// commands that compile C: with -c, or straight from .c files to a program
const compiles = (cmds) => cmds.filter((c) => /^\S*cc\s/.test(c) && (/\s-c\b/.test(c) || /\.c(\s|$)/.test(c)));
const baseName = (p) => p.split("/").pop();

export const makeTests = (id) => makeTestsFor(PROJECT_FILES[id]);

// spec: { name, header, sources(), bonus?(), program?, extra? } (see PROJECT_FILES)
export function makeTestsFor(spec) {
  const read = (text) => parseMakefile(text);
  const run = (mf, goals, files) => goals.map((g) => simulate(mf, g, files));
  const tests = [
    { name: "make can read it", run(text) {
      const mf = read(text);
      return ok(!mf.errors.length, mf.errors.map((e) => `Makefile:${e.line}: ${e.msg}.`));
    } },
    { name: "has the rules $(NAME), all, clean, fclean and re", run(text) {
      const mf = read(text);
      const name = expandVars("$(NAME)", mf.vars);
      const targets = new Set(mf.rules.flatMap((r) => words(expandVars(r.targets.join(" "), mf.vars))));
      const lack = [name ? [name, "$(NAME)"] : [null, "$(NAME)"], ["all", "all"], ["clean", "clean"], ["fclean", "fclean"], ["re", "re"]].filter(([t]) => !t || !targets.has(t)).map(([, label]) => label);
      return ok(!lack.length, [`Missing rule${lack.length > 1 ? "s" : ""}: ${lack.join(", ")}.`]);
    } },
    { name: "compiles with cc -Wall -Wextra -Werror", run(text) {
      const mf = read(text);
      const [r] = run(mf, ["all"], makeEnv(spec));
      const cc = compiles(r.commands);
      if (!cc.length) return ok(false, [r.errors[0] || "make all compiles nothing."]);
      const msgs = [];
      if (cc.some((c) => !/^cc\s/.test(c))) msgs.push(`Compile with cc: make runs ${cc.find((c) => !/^cc\s/.test(c)).split(" ")[0]}.`);
      const lack = ["-Wall", "-Wextra", "-Werror"].filter((f) => !cc.every((c) => words(c).includes(f)));
      if (lack.length) msgs.push(`Add ${lack.join(" ")} to every compile command (usually in CFLAGS).`);
      return ok(!msgs.length, msgs);
    } },
    { name: "compiles every file of the project", run(text) {
      const mf = read(text);
      const [r] = run(mf, ["all"], makeEnv(spec));
      const built = new Set(compiles(r.commands).flatMap((c) => words(c).filter((w) => w.endsWith(".c"))));
      const lack = spec.sources().filter((f) => !built.has(f));
      return ok(!lack.length, [r.errors[0] || `make does not compile ${lack.slice(0, 6).join(", ")}${lack.length > 6 ? ` and ${lack.length - 6} more` : ""}.`]);
    } },
    spec.program ? { name: `links ${spec.name} with cc`, run(text) {
      const mf = read(text);
      const name = expandVars("$(NAME)", mf.vars);
      if (name !== spec.name) return ok(false, [name ? `NAME is ${name}; the subject asks for ${spec.name}.` : `Set NAME = ${spec.name}.`]);
      const files = makeEnv(spec);
      const [r] = run(mf, ["all"], files);
      const link = r.commands.find((c) => { const w = words(c), o = w.indexOf("-o"); return /^cc\s/.test(c) && !w.includes("-c") && o >= 0 && w[o + 1] === spec.name; });
      if (!link || !files.has(spec.name)) return ok(false, [r.errors[0] || `No cc command links ${spec.name}: the objects are linked with cc … -o ${spec.name}.`]);
      // objects may live in a folder of their own (obj/x.o), or the .c files may be linked directly
      const linked = new Set(words(link).map(baseName));
      const lack = spec.sources().map(baseName).filter((c) => !linked.has(c.replace(/\.c$/, ".o")) && !linked.has(c)).map((c) => c.replace(/\.c$/, ".o"));
      return ok(!lack.length, [`The link command leaves out ${lack.slice(0, 4).join(", ")}${lack.length > 4 ? "…" : ""}.`]);
    } } : { name: `builds ${spec.name} with ar`, run(text) {
      const mf = read(text);
      const name = expandVars("$(NAME)", mf.vars);
      if (name !== spec.name) return ok(false, [name ? `NAME is ${name}; the subject asks for ${spec.name}.` : `Set NAME = ${spec.name}.`]);
      const files = makeEnv(spec);
      const [r] = run(mf, ["all"], files);
      const ar = r.commands.find((c) => /^ar\s/.test(c) && words(c).includes(spec.name));
      return ok(ar && files.has(spec.name), [r.errors[0] || `No ar command creates ${spec.name}; a library is made with ar rcs.`]);
    } },
    { name: "uses no wildcards", run(text) {
      const bad = text.split("\n").map((l, k) => ({ l: l.replace(/#.*$/, ""), k: k + 1 })).filter((x) => !x.l.startsWith("\t") && (/\$\(wildcard/.test(x.l) || /\*/.test(x.l)));
      return ok(!bad.length, bad.map((x) => `Line ${x.k}: list the files by name; wildcards are refused at evaluation.`));
    } },
    { name: "does not relink", run(text) {
      const mf = read(text);
      const files = makeEnv(spec);
      const [, again] = run(mf, ["all", "all"], files);
      return ok(!again.commands.length && !again.errors.length, [again.errors[0] || `A second make runs again: ${again.commands[0]}. ${spec.name} should depend on the object files, and not on a phony rule.`]);
    } },
    { name: "clean, fclean and re do their jobs", run(text) {
      const mf = read(text);
      const files = makeEnv(spec);
      run(mf, ["all", "clean"], files);
      const objs = [...files.keys()].filter((f) => f.endsWith(".o"));
      if (objs.length) return ok(false, [`make clean leaves ${objs.slice(0, 3).join(", ")}${objs.length > 3 ? "…" : ""}.`]);
      run(mf, ["all", "fclean"], files);
      const left = [...files.keys()].filter((f) => f.endsWith(".o") || f === spec.name);
      if (left.length) return ok(false, [`make fclean leaves ${left.slice(0, 3).join(", ")}.`]);
      const [re] = run(mf, ["re"], files);
      return ok(files.has(spec.name), [re.errors[0] || `make re does not rebuild ${spec.name}.`]);
    } },
    { name: ".PHONY names all, clean, fclean and re", run(text) {
      const mf = read(text);
      const phony = new Set([...mf.phony].flatMap((p) => words(expandVars(p, mf.vars))));
      const lack = ["all", "clean", "fclean", "re"].filter((t) => !phony.has(t));
      return ok(!lack.length, [`Add ${lack.join(", ")} to .PHONY, so a file with that name never stops the rule.`]);
    } },
  ];
  if (spec.bonus) tests.push({ name: "builds the bonus list functions (make or make bonus)", bonus: true, run(text) {
    const mf = read(text);
    const files = makeEnv(spec);
    const hasBonus = mf.rules.some((r) => r.targets.includes("bonus"));
    const rs = run(mf, hasBonus ? ["all", "bonus"] : ["all"], files);
    const built = new Set(rs.flatMap((r) => compiles(r.commands)).flatMap((c) => words(c).filter((w) => w.endsWith(".c"))));
    const lack = spec.bonus().filter((f) => !built.has(f));
    return ok(!lack.length, [`${hasBonus ? "make bonus" : "make"} does not compile ${lack.slice(0, 4).join(", ")}${lack.length > 4 ? "…" : ""}; add a bonus rule that builds them.`]);
  } });
  return tests;
}

// What the student would see in a terminal: make, then make again.
export function makeDryRun(id, text) {
  const spec = typeof id === "string" ? PROJECT_FILES[id] : id;
  const mf = parseMakefile(text);
  if (mf.errors.length) return `$ make\nMakefile:${mf.errors[0].line}: *** ${mf.errors[0].msg}.  Stop.\n`;
  const files = makeEnv(spec);
  const phony = new Set([...mf.phony].flatMap((p) => words(expandVars(p, mf.vars))));
  const show = (r) => {
    if (r.errors.length) return r.commands.join("\n") + (r.commands.length ? "\n" : "") + `make: *** ${r.errors[0]}  Stop.`;
    if (r.commands.length) return r.commands.join("\n");
    return phony.has(r.goal) ? `make: Nothing to be done for '${r.goal}'.` : `make: '${r.goal}' is up to date.`;
  };
  const first = simulate(mf, undefined, files);
  const second = simulate(mf, undefined, files);
  return `$ make\n${show(first)}\n\n$ make          # again: nothing should happen\n${show(second)}\n`;
}

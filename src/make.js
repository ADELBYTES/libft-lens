// A small make: enough of GNU make to read a 42 project Makefile, check it
// and show what `make` would run. Nothing is executed; files are a Map of
// name -> modification time, and recipes only create or delete names in it.

const ASSIGN = /^([A-Za-z_][\w.]*)\s*(\?=|::=|:=|\+=|=)\s*(.*)$/;
const RULE = /^([^:=#]+?)\s*::?(?!=)\s*(.*)$/;
const IGNORED = /^(-?include|sinclude|ifeq|ifneq|ifdef|ifndef|else|endif|export|unexport|override|vpath|define|endef)\b/;

export function parseMakefile(text) {
  const vars = {}, rules = [], phony = new Set(), errors = [];
  const raw = text.replace(/\r\n?/g, "\n").split("\n");
  let cur = null;
  for (let k = 0; k < raw.length; k++) {
    const lineNo = k + 1;
    let line = raw[k];
    // backslash-newline joins lines (one space, like make)
    while (/\\$/.test(line) && k + 1 < raw.length) line = line.slice(0, -1).replace(/\s*$/, " ") + raw[++k].replace(/^\s+/, "");
    if (line.startsWith("\t")) {
      if (!cur) { if (line.trim()) errors.push({ line: lineNo, msg: "recipe commences before first target" }); continue; }
      if (line.trim()) cur.recipe.push(line.slice(1).trim());
      continue;
    }
    const body = stripComment(line).trim();
    if (!body) continue;
    if (IGNORED.test(body)) { cur = null; continue; }
    let m;
    if ((m = ASSIGN.exec(body))) {
      cur = null;
      const [, name, op, value] = m;
      if (op === "?=") { if (!(name in vars)) vars[name] = { value, simple: false }; }
      else if (op === "+=") vars[name] = vars[name] ? { ...vars[name], value: `${vars[name].value} ${vars[name].simple ? expandVars(value, vars) : value}` } : { value, simple: false };
      else if (op === ":=" || op === "::=") vars[name] = { value: expandVars(value, vars), simple: true };
      else vars[name] = { value, simple: false };
      continue;
    }
    if ((m = RULE.exec(body))) {
      const [deps, inline] = splitInline(m[2]);
      cur = { targets: m[1].trim().split(/\s+/), prereqs: deps.trim() ? deps.trim().split(/\s+/) : [], recipe: inline ? [inline] : [], line: lineNo };
      if (cur.targets.includes(".PHONY")) { cur.prereqs.forEach((p) => phony.add(p)); cur = null; continue; }
      rules.push(cur);
      continue;
    }
    errors.push({ line: lineNo, msg: /^ +/.test(line) && cur ? "missing separator (recipe lines start with a tab, not spaces)" : "missing separator" });
  }
  return { vars, rules, phony, errors };
}

function stripComment(line) {
  const k = line.search(/(?<!\\)#/);
  return k < 0 ? line : line.slice(0, k);
}

function splitInline(s) {
  const k = s.indexOf(";");
  return k < 0 ? [s, ""] : [s.slice(0, k), s.slice(k + 1).trim()];
}

// $(X), ${X}, $(X:.c=.o), $(patsubst ...), $(addprefix ...), $(addsuffix ...),
// $(wildcard ...), $@ $< $^ $? $* and $$. `vars` holds { value, simple }
// entries (or plain strings), `auto` the automatic variables.
export function expandVars(str, vars, auto = {}, files = null, depth = 0) {
  if (depth > 20) return "";
  let out = "";
  for (let i = 0; i < str.length; i++) {
    if (str[i] !== "$") { out += str[i]; continue; }
    const c = str[++i];
    if (c === undefined) break;
    if (c === "$") { out += "$"; continue; }
    if (c === "(" || c === "{") {
      const close = c === "(" ? ")" : "}";
      let j = i + 1, level = 1;
      for (; j < str.length; j++) {
        if (str[j] === c) level++;
        else if (str[j] === close && --level === 0) break;
      }
      out += ref(str.slice(i + 1, j), vars, auto, files, depth);
      i = j;
      continue;
    }
    out += c in auto ? auto[c] : lookup(c, vars, auto, files, depth);
  }
  return out;
}

function lookup(name, vars, auto, files, depth) {
  if (name === "MAKE") return "make";
  if (name === "CC" && vars.CC == null) return "cc"; // make's default compiler
  const v = vars[name];
  if (v == null) return "";
  if (typeof v === "string") return v;
  return v.simple ? v.value : expandVars(v.value, vars, auto, files, depth + 1);
}

const words = (s) => s.trim().split(/\s+/).filter(Boolean);
const pat = (p, w) => {
  const k = p.indexOf("%");
  if (k < 0) return p === w ? "" : null;
  const pre = p.slice(0, k), suf = p.slice(k + 1);
  return w.length >= pre.length + suf.length && w.startsWith(pre) && w.endsWith(suf) ? w.slice(pre.length, w.length - suf.length) : null;
};

function ref(inner, vars, auto, files, depth) {
  const E = (s) => expandVars(s, vars, auto, files, depth + 1);
  const fn = /^(patsubst|addprefix|addsuffix|wildcard|notdir|basename|subst|strip|filter-out|filter|shell)\s+([\s\S]*)$/.exec(inner);
  if (fn) {
    const args = splitArgs(fn[2]);
    switch (fn[1]) {
      case "patsubst": { const [from, to, list] = args.map(E); return words(list).map((w) => { const s = pat(from, w); return s == null ? w : to.replace("%", s); }).join(" "); }
      case "addprefix": { const [p, list] = args.map(E); return words(list).map((w) => p + w).join(" "); }
      case "addsuffix": { const [p, list] = args.map(E); return words(list).map((w) => w + p).join(" "); }
      case "notdir": return words(E(args[0])).map((w) => w.replace(/.*\//, "")).join(" ");
      case "basename": return words(E(args[0])).map((w) => w.replace(/\.[^./]*$/, "")).join(" ");
      case "subst": { const [from, to, text] = args.map(E); return text.split(from).join(to); }
      case "strip": return words(E(args[0])).join(" ");
      case "filter": case "filter-out": {
        const [ps, list] = args.map(E);
        const keep = (w) => words(ps).some((p) => pat(p, w) != null);
        return words(list).filter((w) => (fn[1] === "filter") === keep(w)).join(" ");
      }
      case "wildcard": return words(E(args[0])).flatMap((p) => [...(files ? files.keys() : [])].filter((f) => globMatch(p, f)).sort()).join(" ");
      case "shell": return "";
    }
  }
  const sub = /^([^:]+):([^=]*)=(.*)$/.exec(inner);
  if (sub) {
    const from = sub[2].includes("%") ? sub[2] : "%" + sub[2], to = sub[3].includes("%") ? sub[3] : "%" + sub[3];
    return words(lookup(E(sub[1]), vars, auto, files, depth)).map((w) => { const s = pat(from, w); return s == null ? w : to.replace("%", s); }).join(" ");
  }
  return lookup(E(inner), vars, auto, files, depth);
}

function splitArgs(s) {
  const out = [];
  let level = 0, cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "{") level++;
    if (ch === ")" || ch === "}") level--;
    if (ch === "," && level === 0) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}

const globMatch = (p, f) => new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, ".") + "$").test(f);

// Runs `make goal` against `files` (changed in place). Returns the commands
// make would print, in order, and any errors that would stop it.
export function simulate(mf, goal, files) {
  let clock = Math.max(1, ...files.values()) + 1;
  const E = (s, auto = {}) => expandVars(s, mf.vars, auto, files);
  const phony = new Set([...mf.phony].flatMap((p) => words(E(p))));
  const explicit = new Map(), patterns = [];
  for (const r of mf.rules) {
    const targets = words(E(r.targets.join(" ")));
    // after a |, order-only prerequisites (an objects folder): made first, never a reason to rebuild
    const [normal, order = ""] = r.prereqs.join(" ").split("|");
    const rule = { prereqs: words(E(normal)), order: words(E(order)), recipe: r.recipe, line: r.line };
    for (const t of targets) {
      if (t.includes("%")) { patterns.push({ target: t, ...rule }); continue; }
      const prev = explicit.get(t);
      explicit.set(t, prev ? { prereqs: [...prev.prereqs, ...rule.prereqs], order: [...prev.order, ...rule.order], recipe: rule.recipe.length ? rule.recipe : prev.recipe, line: prev.line } : rule);
    }
  }
  const first = mf.rules.map((r) => words(E(r.targets.join(" ")))[0]).find((t) => t && !t.startsWith(".") && !t.includes("%"));
  const commands = [], errors = [], done = new Set();

  const build = (target, chain = []) => {
    if (done.has(target) || errors.length) return;
    if (chain.includes(target)) { errors.push(`Circular ${chain.at(-1)} <- ${target} dependency dropped.`); return; }
    let rule = explicit.get(target);
    if (!rule || !rule.recipe.length) {
      for (const p of patterns) {
        const stem = pat(p.target, target);
        if (stem == null) continue;
        const pre = p.prereqs.map((x) => x.replace("%", stem));
        if (pre.every((x) => files.has(x) || explicit.has(x))) { rule = { prereqs: [...pre, ...(rule ? rule.prereqs : [])], order: [...p.order.map((x) => x.replace("%", stem)), ...(rule ? rule.order : [])], recipe: p.recipe }; break; }
      }
    }
    // make's built-in rule: x.o from x.c with $(CC) $(CFLAGS) -c
    if (!rule && /\.o$/.test(target) && (files.has(target.slice(0, -2) + ".c") || explicit.has(target.slice(0, -2) + ".c"))) {
      rule = { prereqs: [target.slice(0, -2) + ".c"], order: [], recipe: ["$(CC) $(CFLAGS) $(CPPFLAGS) -c -o $@ $<"] };
    }
    if (!rule) {
      if (!files.has(target)) errors.push(`No rule to make target '${target}'${chain.length ? `, needed by '${chain.at(-1)}'` : ""}.`);
      done.add(target);
      return;
    }
    for (const p of [...rule.prereqs, ...(rule.order || [])]) build(p, [...chain, target]);
    if (errors.length) return;
    const own = files.get(target);
    // a phony prerequisite is always out of date, so it forces a rebuild (a relink)
    const stale = phony.has(target) || own == null || rule.prereqs.some((p) => phony.has(p) || (files.get(p) || 0) > own);
    done.add(target);
    if (!stale || !rule.recipe.length) return;
    const pre = [...new Set(rule.prereqs)];
    const auto = { "@": target, "<": rule.prereqs[0] || "", "^": pre.join(" "), "?": pre.filter((p) => (files.get(p) || 0) > (own || 0)).join(" "), "*": "" };
    for (const line of rule.recipe) {
      const cmd = E(line, auto).replace(/^[@+-]+/, "").replace(/[ \t]+/g, " ").trim();
      if (!cmd) continue;
      commands.push(cmd);
      const argv = words(cmd);
      // rm -r also removes what is inside a folder
      const deep = argv.some((a) => /^-\w*[rR]/.test(a));
      if (argv[0] === "rm") for (const f of argv.slice(1).filter((a) => !a.startsWith("-"))) for (const k of [...files.keys()]) if (globMatch(f, k) || (deep && k.startsWith(f.replace(/\/$/, "") + "/"))) files.delete(k);
    }
    if (!phony.has(target) && !rule.recipe.every((l) => /^\s*[@+-]*\s*(rm|echo)\b/.test(E(l, auto)))) files.set(target, clock++);
  };
  const goalName = goal || first;
  if (!goalName) return { commands, errors: ["No targets."], goal: goalName };
  build(goalName);
  return { commands, errors, goal: goalName };
}

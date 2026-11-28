import test from "node:test";
import assert from "node:assert/strict";
import { EXAM02, EXAM_LEVELS, casesOf, exampleCases, shellWords } from "../src/exam02.js";
import { gradeJobs, gradeResult, showCase } from "../src/grader.js";
import { compile } from "../src/program.js";
import { run } from "../src/interp.js";
import { summarize } from "../src/worker.js";

// grade like the page does, but on this thread
function grade(name, code) {
  const g = gradeJobs(name, code);
  if (g.staticFail) return { ok: false, msg: g.staticFail };
  const results = g.jobs.map((a) => summarize(run(compile(a), { trace: false, quietFiles: ["lib"], maxSteps: 150000, argv: a.argv })));
  return gradeResult(name, g, results);
}

test("56 exercises in four levels, each with what grading needs", () => {
  assert.deepEqual(EXAM_LEVELS.map((l) => l.length), [12, 19, 15, 10]);
  for (const [name, e] of Object.entries(EXAM02)) {
    assert.ok(e.subject.includes(`Assignment name  : ${name}`) || e.subject.includes(name), `${name} has its subject`);
    assert.ok(Array.isArray(e.allowed), `${name} allowed list`);
    if (e.kind === "program") assert.ok(casesOf(name).length >= 3, `${name} has at least 3 cases`);
    else assert.match(e.driver, /\bmain\(void\)/, `${name} has a driver`);
  }
});

test("subject examples become command lines, quoted like a shell", () => {
  assert.deepEqual(shellWords(` "a b" '' c`), ["a b", "", "c"]);
  assert.deepEqual(shellWords(`"x\\"y" pre"mid"post`), ['x"y', "premidpost"]);
  assert.deepEqual(exampleCases('$> ./x "a b" \'\' c | cat -e\nab$\n$> ./x\n', "x"), [{ argv: ["a b", "", "c"], catE: true }, { argv: [], catE: false }]);
  assert.deepEqual(EXAM02.ft_strlen.allowed, []);
  assert.deepEqual(EXAM02.first_word.allowed, ["write"]);
});

for (const name of Object.keys(EXAM02)) {
  test(`${name}: the reference passes its own grading`, () => {
    const r = grade(name, EXAM02[name].solution);
    assert.equal(r.ok, true, r.msg);
  });
}

test("a wrong answer shows the case, what was expected and what was printed", () => {
  const last = EXAM02.first_word.solution.replace(/while \(str\[i\] == ' ' \|\| str\[i\] == '\\t'\)\n\t\ti\+\+;/, "while (str[i])\n\t\ti++;\n\twhile (i > 0 && str[i - 1] != ' ')\n\t\ti--;");
  assert.notEqual(last, EXAM02.first_word.solution);
  const r = grade("first_word", last);
  assert.equal(r.ok, false);
  assert.match(r.msg, /\$> \.\/first_word "FOR PONY" \| cat -e/);
  assert.match(r.msg, /Expected:\s+FOR\$/);
  assert.match(r.msg, /Yours:\s+PONY\$/);
});

test("a function the subject does not allow fails before running", () => {
  const code = "#include <stdio.h>\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tprintf(\"%s\", argv[1]);\n\tprintf(\"\\n\");\n\treturn (0);\n}\n";
  const r = grade("first_word", code);
  assert.equal(r.ok, false);
  assert.match(r.msg, /printf\(\) is not allowed/);
});

test("what cc -Wall -Wextra -Werror refuses fails", () => {
  const code = EXAM02.first_word.solution.replace("\tint\ti;\n", "\tint\ti;\n\tint\tunused;\n");
  const r = grade("first_word", code);
  assert.equal(r.ok, false);
  assert.match(r.msg, /unused/);
});

test("a function exercise is graded with our main, even if the file has its own", () => {
  const code = EXAM02.ft_strlen.solution + "\nint\tmain(void)\n{\n\treturn (0);\n}\n";
  assert.equal(grade("ft_strlen", code).ok, true);
  assert.equal(grade("ft_strlen", "int\tft_strlen(char *str)\n{\n\treturn (str[0] != 0);\n}\n").ok, false);
});

test("an empty file and a program that prints nothing are reported clearly", () => {
  assert.match(grade("first_word", "").msg, /empty/);
  const r = grade("first_word", "int\tmain(void)\n{\n\treturn (0);\n}\n");
  assert.equal(r.ok, false);
  assert.match(r.msg, /Yours:\s+\(nothing\)/);
});

test("a case is shown as the command a student would type", () => {
  assert.equal(showCase("first_word", { argv: ["a b", "", "c"], catE: true }), `$> ./first_word "a b" "" c | cat -e`);
});

import { EXAM_TIPS } from "../src/exam02tips.js";
import { guardReply } from "../src/coachcore.js";

test("every Exam 02 exercise has 2 to 4 tips, and no tip contains code", () => {
  assert.deepEqual(Object.keys(EXAM_TIPS).sort(), Object.keys(EXAM02).sort());
  for (const [name, tips] of Object.entries(EXAM_TIPS)) {
    assert.ok(tips.length >= 2 && tips.length <= 4, `${name}: ${tips.length} tips`);
    for (const t of tips) assert.equal(guardReply(t), t, `${name}: "${t}" reads as code`);
  }
});

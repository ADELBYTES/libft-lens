// The tester view's marks, the way community testers print them: every check
// of a function numbered in order and marked OK or KO, exact-size malloc
// checks as MOK/MKO, a leak as LEAKS.KO, a crash as CRASH, a run that never
// answered as TIMEOUT. Header and Makefile checks count one mark each.

// tests: the function's tests; results: the worker's summary per test (null if it never answered)
export function marks(tests, results) {
  const out = [];
  let n = 0;
  const add = (label, ok, msg, test) => out.push({ n: ++n, label, ok, msg: msg || "", test, bonus: !!tests[test].bonus });
  tests.forEach((t, k) => {
    const r = results[k];
    if (!r) { add("TIMEOUT", false, "This test ran for too long: an endless loop?", k); return; }
    // header and Makefile checks, and whole-program tests: one mark each
    if (!r.checks) {
      const label = r.ok ? "OK" : r.error ? (/^Stopped after/.test(r.error) ? "TIMEOUT" : "CRASH") : r.leaked ? "LEAKS.KO" : "KO";
      add(label, r.ok, (r.msgs || []).join(" "), k);
      return;
    }
    for (const c of r.checks) add(c.alloc ? (c.ok ? "MOK" : "MKO") : c.ok ? "OK" : "KO", c.ok, c.msg, k);
    if (r.error) add("CRASH", false, r.error, k);
    else if (r.leaked) add("LEAKS.KO", false, (r.msgs || []).find((x) => /^Leaked/.test(x)), k);
    else if (!r.checks.length) add("KO", false, (r.msgs || [])[0] || "The test never reached its checks.", k);
  });
  return out;
}

export const fileVerdict = (tests, m) => (m.every((x) => x.ok || x.bonus) ? "OK" : "KO");

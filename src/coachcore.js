// The coach's rules and safety nets, kept apart from the page so they can be
// tested. The coach sees what the student sees and what the interpreter
// proved, never the reference solution, and whatever the model replies goes
// through guardReply, which takes C code out before it reaches the screen.

export const SYSTEM_RULES = `You are the coach inside libft Lens, a learning tool for 42 students who write their C themselves (libft, ft_printf, get_next_line, Exam 02 practice). Help the student understand; never do the work for them.

Rules:
1. Never write C code: no functions, no lines, no fixes, and no step-by-step pseudo-code that maps line for line onto C. Do not complete or correct the student's lines. If they ask for code or for the answer, say kindly that you will not write it, and give the idea instead.
2. Do not state the fix either (which value to return, which line to change, what to write). Point at where to look and what to compare, and let the student find the change.
3. Build on what the interpreter showed: the failing test, the error, the line numbers, and what the memory view shows (cells, the '\\0' terminator, pointers drawn as arrows, freed blocks).
4. Explain the idea in plain words, then end with one short question that leads the student to their next step.
5. Be brief: about 120 words at most. Answer in the language the student writes in.
6. You only see the student's code and its run, never a reference solution. Do not invent results.

A good answer: "Your loop stops when s[i] is the terminator. At that moment, what does i count: only the letters, or something more? Compare with what the test expected for "hi!"."
A bad answer, never give one like it: "Return i instead of i + 1."`;

export const NOTE = "(code removed: write this part yourself)";
export const FIX_NOTE = "(the change is yours to find)";
// an instruction that names the change: "Return i instead of i + 1", "Change it to s[i] != c"
const FIX_VERB = /^(return|change|replace|use|write|remove|delete|drop|add|subtract|set|swap|move|put|make|just)\b/i;
// "return i, not i + 1", "use x instead of y", "change the condition to s[i] != c"
const OPERAND = String.raw`[\w[\]()'\\*&.]+(?:\s*[-+*/%]\s*[\w[\]()'\\]+)?`;
const FIX_CLAUSE = new RegExp(String.raw`\b(?:return|use|write|put)\s+${OPERAND}\s*(?:—|–|-|,)?\s*(?:not|instead of|rather than)\s+${OPERAND}|\b(?:change|replace|set)\s+[^.!?]{0,40}?\b(?:to|with|by)\s+${OPERAND}(?:\s*(?:[=!<>]=|<|>|&&|\|\|)\s*${OPERAND})?`, "gi");
const CODEISH = /\w\s*([-+*/%]|[=!<>]=|<|>|&&|\|\|)\s*\w|\w\[[^\]]*\]|\w\(|'\\?.'/;
const MAX_CODE_LINES = 300;

// What the student is looking at, as plain text for the model.
export function contextText(info) {
  const out = [];
  out.push("## Where");
  if (info.where) out.push(info.where);
  if (info.goal) out.push(`Goal: ${info.goal}`);
  for (const p of info.prototypes || []) out.push(`Prototype: ${p}`);
  if (info.allowed) out.push(`Allowed functions: ${info.allowed.length ? info.allowed.join(", ") : "none"}`);
  if (info.step) out.push(`Next step in the plan: ${info.step}`);
  if (info.args) out.push(`Arguments given to main: ${info.args}`);
  if (info.test) out.push("", "## Test being watched", `${info.test.name}: ${info.test.result}`);
  if (info.issues && info.issues.length) out.push("", "## Problems found without running", ...info.issues.slice(0, 8).map((x) => `- ${x}`));
  if (info.code != null) {
    const lines = info.code.split("\n");
    const shown = lines.slice(0, MAX_CODE_LINES).map((l, k) => `${String(k + 1).padStart(3)} | ${l}`);
    out.push("", "## The student's code", ...shown);
    if (lines.length > MAX_CODE_LINES) out.push(`(${lines.length - MAX_CODE_LINES} more lines not shown)`);
  }
  if (info.narration) out.push("", "## At the step shown in the visualizer", info.narration);
  if (info.output) out.push(`Output so far: ${JSON.stringify(info.output)}`);
  return out.join("\n");
}

// Qwen3 models think out loud unless told not to
const quiet = (model) => /qwen3/i.test(model || "");

export function buildMessages({ context, history, question, model }) {
  return [
    { role: "system", content: `${SYSTEM_RULES}\n\nWhat the student sees right now:\n\n${context}` },
    ...history.slice(-8),
    { role: "user", content: quiet(model) ? `${question} /no_think` : question },
  ];
}

// <think>…</think> is the model's scratchpad: never shown, even half-written
export function stripThink(raw) {
  let text = raw.replace(/<think>[\s\S]*?<\/think>/g, "");
  const open = text.indexOf("<think>");
  const thinking = open >= 0;
  if (thinking) text = text.slice(0, open);
  return { text: text.replace(/^\s+/, ""), thinking };
}

// Reads OpenAI-style server-sent events. `rest` is an unfinished line to prepend next time.
export function parseSSE(buffer) {
  const lines = buffer.split("\n");
  const rest = lines.pop();
  const deltas = [];
  let done = false;
  for (const line of lines) {
    const m = /^data:\s*(.*)$/.exec(line.trim());
    if (!m) continue;
    if (m[1] === "[DONE]") { done = true; continue; }
    try {
      const d = JSON.parse(m[1]).choices?.[0]?.delta || {};
      const content = d.content || "", thinking = d.reasoning_content || d.reasoning || "";
      if (content || thinking) deltas.push({ content, thinking });
    } catch { /* a keep-alive or a line that is not JSON */ }
  }
  return { deltas, rest, done };
}

// a line that reads as C rather than as a sentence
function looksLikeC(line) {
  const t = line.trim();
  if (!t) return false;
  if (/^[{}]\s*;?$/.test(t)) return true;
  if (/^(}\s*)?(if|else if|while|for|switch)\s*\(.*\)\s*\{?\s*$/.test(t) || /^(}\s*)?else\s*\{?$/.test(t)) return true;
  if (/^(return|break|continue)\b.*;\s*$/.test(t)) return true;
  if (/^(static\s+|const\s+|unsigned\s+|signed\s+)*(int|char|void|size_t|ssize_t|long|short|t_\w+)\b[\s*]+\**\w+\s*\(.*\)?\s*[{;]?\s*$/.test(t) && /\(|;/.test(t)) return true;
  if (/^(static\s+|const\s+|unsigned\s+|signed\s+)*(int|char|void|size_t|ssize_t|long|short|t_\w+)\s+\**\w+(\[\w*\])?\s*(=.*)?;\s*$/.test(t)) return true;
  if (/;\s*$/.test(t) && /[=()[\]]|\+\+|--/.test(t) && !/\s{2,}\w+\s\w+\s\w+/.test(t) && t.split(" ").length < 14) return true;
  return false;
}

// Takes C code out of a reply: fenced blocks (closed or not), lines that read
// as C, and inline code longer than a name. Neighbouring removals merge.
export function guardReply(text) {
  let s = text.replace(/```[\s\S]*?(```|$)/g, `\n${NOTE}\n`);
  const lines = s.split("\n").map((l) => (l === NOTE || looksLikeC(l) ? NOTE : l));
  const merged = [];
  for (const l of lines) {
    if (l === NOTE && merged.filter((x) => x.trim()).at(-1) === NOTE) continue;
    if (l === NOTE) while (merged.length && !merged.at(-1).trim() && merged.filter((x) => x.trim()).at(-1) === NOTE) merged.pop();
    merged.push(l);
  }
  s = merged.join("\n").replace(/`([^`\n]+)`/g, (m, inner) => (inner.length > 24 || /[;{}]/.test(inner) ? "(code removed)" : m));
  // sentences that dictate the fix, even in words
  // (read without `code` and **bold** marks, which models like to wrap around the fix)
  s = s.split("\n").map((line) => line.replace(/[^.!?]+[.!?]*/g, (sentence) => {
    const plain = sentence.replace(/`|\*\*/g, ""), t = plain.trim();
    if (FIX_VERB.test(t) && CODEISH.test(t)) return sentence.replace(sentence.trim(), FIX_NOTE);
    // the same inside a sentence: "…, so return i, not i + 1."
    const cut = plain.replace(FIX_CLAUSE, (m) => (CODEISH.test(m) ? FIX_NOTE : m));
    return cut === plain ? sentence : cut;
  })).join("\n");
  return s.replace(/\n{3,}/g, "\n\n").trim();
}

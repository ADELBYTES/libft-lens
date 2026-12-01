// Loading a student's project folder: which project it is, which of its files
// are exercises here, and which are not. Nothing is read beyond .c, .h and
// Makefile files, and nothing leaves the browser.

import { PACKS } from "./exercises.js";
import { fileOf } from "./project.js";
import { linkFolder } from "./folder.js";

export const MAX_FILE = 256 * 1024;
export const wanted = (name) => /\.(c|h)$/.test(name) || name === "Makefile";

// the project is told by its header; get_next_line and ft_printf folders often carry a libft too
const HEADERS = [["push_swap.h", "push_swap"], ["get_next_line.h", "get_next_line"], ["get_next_line_bonus.h", "get_next_line"], ["ft_printf.h", "ft_printf"], ["libft.h", "libft"]];
const NOTES = { "get_next_line_utils_bonus.c": "the same as get_next_line_utils.c here" };

// files: [{ path, name, text }] → { pack, matches, ignored, missing } or { error }
export function planImport(files) {
  const depth = (f) => f.path.split("/").length;
  const byName = new Map();
  for (const f of [...files].sort((x, y) => depth(x) - depth(y))) if (!byName.has(f.name)) byName.set(f.name, f);
  // a push_swap folder is told by its Makefile too, since its header may have any name and a libft may sit inside
  const top = [...files].filter((f) => f.name === "Makefile").sort((x, y) => depth(x) - depth(y))[0];
  const found = top && /^\s*NAME\s*[:?]?=\s*push_swap\s*$/m.test(top.text) ? ["Makefile", "push_swap"] : HEADERS.find(([h]) => byName.has(h));
  if (!found) return { error: "No libft.h, ft_printf.h, get_next_line.h or push_swap.h in this folder. Choose the folder of one project (the one with its header and Makefile)." };
  const pack = found[1];
  const matches = [], missing = [], used = new Set();
  for (const id of PACKS[pack].order) {
    const f = byName.get(fileOf(id));
    if (f) { matches.push({ id, file: fileOf(id), path: f.path, code: f.text }); used.add(f); }
    else missing.push(fileOf(id));
  }
  const ignored = files.filter((f) => !used.has(f)).map((f) => ({ path: f.path, why: NOTES[f.name] || (byName.get(f.name) !== f ? "another copy of the same file name" : "not an exercise of this project") }));
  // push_swap files can have any names: the whole program, linked from main
  return pack === "push_swap" ? { pack, matches, ignored, missing, whole: linkFolder(files) } : { pack, matches, ignored, missing };
}

import { getDoc } from "../context.ts";
import { extractHeadings } from "../markdown.ts";
import type { Finding, Rule } from "../types.ts";

export const MAX_AGENTS_LINES = 150;

export const h001: Rule = {
  id: "H001",
  title: "AGENTS.md exists and stays short",
  check(ctx) {
    const doc = getDoc(ctx, ctx.agentsPath);
    if (!doc) {
      return [{ rule: "H001", path: ctx.agentsPath, line: 1, message: "AGENTS.md not found", fix: "run `harness-guide init` or write a short AGENTS.md that maps your docs" }];
    }
    const count = doc.text.replace(/\r?\n$/, "").split(/\r?\n/).length;
    if (count <= MAX_AGENTS_LINES) return [];
    const heads = extractHeadings(doc).filter((h) => h.level >= 2);
    let biggest = { text: "", size: 0 };
    heads.forEach((h, i) => {
      const end = i + 1 < heads.length ? heads[i + 1].line : count + 1;
      if (end - h.line > biggest.size) biggest = { text: h.text, size: end - h.line };
    });
    const fix = biggest.size
      ? `split AGENTS.md: move section "${biggest.text}" (${biggest.size} lines) to a page under docs/ and link to it`
      : "split AGENTS.md: move detail into pages under docs/ and keep only links here";
    const f: Finding = { rule: "H001", path: doc.path, line: MAX_AGENTS_LINES + 1, message: `AGENTS.md has ${count} lines (limit ${MAX_AGENTS_LINES})`, fix };
    return [f];
  },
};

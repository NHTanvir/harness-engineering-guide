import { getDoc } from "../context.ts";
import type { Finding, Rule } from "../types.ts";

export const GOLDEN_RULES_PATH = "docs/golden-rules.md";

export const h006: Rule = {
  id: "H006",
  title: "Each golden rule names the check that enforces it",
  check(ctx) {
    const doc = getDoc(ctx, GOLDEN_RULES_PATH);
    if (!doc) {
      return [{ rule: "H006", path: GOLDEN_RULES_PATH, line: 1, message: "golden rules file not found", fix: "run `harness-guide init` or create docs/golden-rules.md with one rule per list item" }];
    }
    const out: Finding[] = [];
    let inFence = false;
    let inItem = false;
    const items: { line: number; text: string }[] = [];
    doc.lines.forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return;
      if (/^([-*+]|\d+[.)])\s+/.test(line)) {
        items.push({ line: i + 1, text: line });
        inItem = true;
      } else if (inItem && /^\s+\S/.test(line)) {
        items[items.length - 1].text += ` ${line.trim()}`;
      } else {
        inItem = false;
      }
    });
    for (const item of items) {
      const spans = [...item.text.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim()).filter((s) => s && !/^(todo|tbd|\.\.\.)$/i.test(s));
      if (spans.length) continue;
      out.push({ rule: "H006", path: doc.path, line: item.line, message: "golden rule has no enforcing check", fix: "append `Enforced by: \\`<lint, test or CI command>\\``, or drop the rule until a check exists" });
    }
    return out;
  },
};

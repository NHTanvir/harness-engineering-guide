import path from "node:path";
import { findStatus } from "../context.ts";
import type { Finding, Rule } from "../types.ts";

export const h005: Rule = {
  id: "H005",
  title: "Decisions carry a number and a Status line",
  check(ctx) {
    const out: Finding[] = [];
    for (const doc of ctx.docs) {
      if (!doc.path.startsWith("docs/decisions/") || doc.path.endsWith("/index.md")) continue;
      const base = path.posix.basename(doc.path);
      if (!/^\d{3,}-/.test(base)) {
        out.push({ rule: "H005", path: doc.path, line: 1, message: "decision file name has no number", fix: `rename to a numbered file such as 0001-${base}` });
      }
      if (!findStatus(doc)) {
        out.push({ rule: "H005", path: doc.path, line: 1, message: "decision has no Status line", fix: "add `Status: proposed`, `accepted`, `superseded` or `deprecated` near the top" });
      }
    }
    return out;
  },
};

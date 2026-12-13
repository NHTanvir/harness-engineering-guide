import { findStatus } from "../context.ts";
import type { Finding, Rule } from "../types.ts";

const ALLOWED = ["draft", "active", "done"];

export const h004: Rule = {
  id: "H004",
  title: "Plans carry Status: draft|active|done",
  check(ctx) {
    const out: Finding[] = [];
    for (const doc of ctx.docs) {
      if (!doc.path.startsWith("docs/plans/") || doc.path.endsWith("/index.md")) continue;
      const status = findStatus(doc);
      if (!status) {
        out.push({ rule: "H004", path: doc.path, line: 1, message: "plan has no Status line", fix: "add `Status: draft`, `Status: active` or `Status: done` near the top" });
      } else if (!ALLOWED.includes(status.value)) {
        out.push({ rule: "H004", path: doc.path, line: status.line, message: `plan status "${status.value}" is not draft, active or done`, fix: "use one of: draft, active, done" });
      }
    }
    return out;
  },
};

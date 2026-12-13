import { exists } from "../context.ts";
import { extractLinks, resolveLink } from "../markdown.ts";
import type { Finding, Rule } from "../types.ts";

export const h002: Rule = {
  id: "H002",
  title: "Every relative link resolves",
  check(ctx) {
    const out: Finding[] = [];
    for (const doc of ctx.docs) {
      for (const link of extractLinks(doc)) {
        const target = resolveLink(doc.path, link.target);
        if (target === null || exists(ctx, target)) continue;
        out.push({ rule: "H002", path: doc.path, line: link.line, message: `broken link ${link.target}`, fix: "create the file or update the link" });
      }
    }
    return out;
  },
};

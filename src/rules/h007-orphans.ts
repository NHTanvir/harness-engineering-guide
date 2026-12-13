import { getDoc } from "../context.ts";
import { extractLinks, resolveLink } from "../markdown.ts";
import type { Finding, Rule } from "../types.ts";

export const h007: Rule = {
  id: "H007",
  title: "No orphan docs: every page is reachable from AGENTS.md",
  check(ctx) {
    if (!getDoc(ctx, ctx.agentsPath)) return [];
    const seen = new Set<string>([ctx.agentsPath]);
    const queue = [ctx.agentsPath];
    while (queue.length) {
      const doc = getDoc(ctx, queue.shift() as string);
      if (!doc) continue;
      for (const l of extractLinks(doc)) {
        const t = resolveLink(doc.path, l.target);
        if (t && !seen.has(t) && getDoc(ctx, t)) {
          seen.add(t);
          queue.push(t);
        }
      }
    }
    const out: Finding[] = [];
    for (const doc of ctx.docs) {
      if (seen.has(doc.path)) continue;
      out.push({ rule: "H007", path: doc.path, line: 1, message: "orphan doc: no link path from AGENTS.md reaches it", fix: "link it from its folder index.md or from AGENTS.md, or delete it" });
    }
    return out;
  },
};

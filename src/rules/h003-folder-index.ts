import fs from "node:fs";
import path from "node:path";
import { getDoc } from "../context.ts";
import { extractLinks, resolveLink } from "../markdown.ts";
import type { Finding, Rule } from "../types.ts";

export const h003: Rule = {
  id: "H003",
  title: "Each docs/*/ folder has an index.md that lists its files",
  check(ctx) {
    const out: Finding[] = [];
    const docsDir = path.join(ctx.root, "docs");
    if (!fs.existsSync(docsDir)) return out;
    const folders = fs.readdirSync(docsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `docs/${e.name}`).sort();
    for (const folder of folders) {
      const indexPath = `${folder}/index.md`;
      const index = getDoc(ctx, indexPath);
      if (!index) {
        out.push({ rule: "H003", path: indexPath, line: 1, message: `${folder}/ has no index.md`, fix: `create ${indexPath} with one link per page in the folder` });
        continue;
      }
      const listed = new Set(extractLinks(index).map((l) => resolveLink(index.path, l.target)));
      const members = ctx.docs.filter((d) => d.path !== indexPath && path.posix.dirname(d.path) === folder);
      for (const m of members) {
        if (listed.has(m.path)) continue;
        out.push({ rule: "H003", path: indexPath, line: 1, message: `index does not list ${path.posix.basename(m.path)}`, fix: `add a link to ./${path.posix.basename(m.path)} with a one-line summary` });
      }
    }
    return out;
  },
};

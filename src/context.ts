import fs from "node:fs";
import path from "node:path";
import { listMarkdown, readDoc } from "./markdown.ts";
import type { Context, Doc } from "./types.ts";

export function loadContext(root: string): Context {
  const agentsPath = "AGENTS.md";
  const paths = listMarkdown(root, "docs");
  if (fs.existsSync(path.join(root, agentsPath))) paths.unshift(agentsPath);
  const docs: Doc[] = paths.map((p) => readDoc(root, p));
  return { root, docs, agentsPath };
}

export function exists(ctx: Context, rel: string): boolean {
  return fs.existsSync(path.join(ctx.root, rel));
}

export function getDoc(ctx: Context, rel: string): Doc | undefined {
  return ctx.docs.find((d) => d.path === rel);
}

export function findStatus(doc: Doc): { value: string; line: number } | null {
  for (let i = 0; i < doc.lines.length; i++) {
    const m = /^\W*status\W*:\W*\s*([A-Za-z-]+)/i.exec(doc.lines[i]);
    if (m) return { value: m[1].toLowerCase(), line: i + 1 };
  }
  return null;
}

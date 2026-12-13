import fs from "node:fs";
import path from "node:path";
import { isGitRepo, lastCommitTime } from "../git.ts";
import { extractCodeSpans, extractLinks, resolveLink } from "../markdown.ts";
import type { Context, Doc, Finding, Rule } from "../types.ts";

export interface DriftEntry {
  doc: string;
  docTime: number;
  codeTime: number;
  paths: string[];
  line: number;
}

function codeRefs(ctx: Context, doc: Doc): Map<string, number> {
  const refs = new Map<string, number>();
  const add = (rel: string | null, line: number) => {
    if (!rel || rel.startsWith("..") || rel === "." || rel.toLowerCase().endsWith(".md")) return;
    if (rel.startsWith("docs/") || refs.has(rel)) return;
    if (fs.existsSync(path.join(ctx.root, rel))) refs.set(rel, line);
  };
  for (const s of extractCodeSpans(doc)) {
    const t = s.target.replace(/^\.\//, "").replace(/\/$/, "");
    if (/\s/.test(t) || !/[/.]/.test(t) || /^[a-z][a-z0-9+.-]*:/i.test(t)) continue;
    add(path.posix.normalize(t), s.line);
  }
  for (const l of extractLinks(doc)) add(resolveLink(doc.path, l.target), l.line);
  return refs;
}

export function findDrift(ctx: Context, sinceDays?: number): DriftEntry[] {
  if (!isGitRepo(ctx.root)) return [];
  const out: DriftEntry[] = [];
  for (const doc of ctx.docs) {
    const docTime = lastCommitTime(ctx.root, doc.path);
    if (docTime === null) continue;
    let codeTime = 0;
    let line = 1;
    const newer: string[] = [];
    for (const [rel, refLine] of codeRefs(ctx, doc)) {
      const t = lastCommitTime(ctx.root, rel, sinceDays);
      if (t === null || t <= docTime) continue;
      newer.push(rel);
      if (t > codeTime) {
        codeTime = t;
        line = refLine;
      }
    }
    if (newer.length) out.push({ doc: doc.path, docTime, codeTime, paths: newer, line });
  }
  return out;
}

export function isoDate(t: number): string {
  return new Date(t * 1000).toISOString().slice(0, 10);
}

export function driftFindings(entries: DriftEntry[]): Finding[] {
  return entries.map((e) => ({
    rule: "H008",
    path: e.doc,
    line: e.line,
    message: `doc last changed ${isoDate(e.docTime)} but ${e.paths.join(", ")} changed ${isoDate(e.codeTime)}`,
    fix: "re-read the referenced code, update the doc, and commit it",
  }));
}

export const h008: Rule = {
  id: "H008",
  title: "Docs are not older than the code they reference",
  check(ctx) {
    return driftFindings(findDrift(ctx));
  },
};

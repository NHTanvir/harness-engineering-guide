import fs from "node:fs";
import path from "node:path";
import type { Doc } from "./types.ts";

export interface Link {
  target: string;
  line: number;
}

const LINK_RE = /!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const REF_DEF_RE = /^\s{0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s+.*)?$/;
const CODE_SPAN_RE = /`([^`\n]+)`/g;

export function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

export function readDoc(root: string, rel: string): Doc {
  const text = fs.readFileSync(path.join(root, rel), "utf8");
  return { path: rel, text, lines: text.split(/\r?\n/) };
}

function stripFences(lines: string[]): string[] {
  let inFence = false;
  let inComment = false;
  return lines.map((l) => {
    if (!inComment && /^\s*(```|~~~)/.test(l)) {
      inFence = !inFence;
      return "";
    }
    if (inFence) return "";
    let line = l;
    if (inComment) {
      const end = line.indexOf("-->");
      if (end === -1) return "";
      line = line.slice(end + 3);
      inComment = false;
    }
    line = line.replace(/<!--.*?-->/g, "");
    const start = line.indexOf("<!--");
    if (start !== -1) {
      line = line.slice(0, start);
      inComment = true;
    }
    return line;
  });
}

export function extractLinks(doc: Doc): Link[] {
  const out: Link[] = [];
  stripFences(doc.lines).forEach((raw, i) => {
    const line = raw.replace(CODE_SPAN_RE, "");
    for (const m of line.matchAll(LINK_RE)) out.push({ target: m[1], line: i + 1 });
    const ref = REF_DEF_RE.exec(line);
    if (ref) out.push({ target: ref[1], line: i + 1 });
  });
  return out;
}

export function extractCodeSpans(doc: Doc): Link[] {
  const out: Link[] = [];
  stripFences(doc.lines).forEach((line, i) => {
    for (const m of line.matchAll(CODE_SPAN_RE)) out.push({ target: m[1].trim(), line: i + 1 });
  });
  return out;
}

export interface Heading {
  level: number;
  text: string;
  line: number;
}

export function extractHeadings(doc: Doc): Heading[] {
  const out: Heading[] = [];
  stripFences(doc.lines).forEach((line, i) => {
    const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) out.push({ level: m[1].length, text: m[2], line: i + 1 });
  });
  return out;
}

export function isExternal(target: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//");
}

export function resolveLink(fromDoc: string, target: string): string | null {
  if (isExternal(target) || target.startsWith("#")) return null;
  let clean = target.split("#")[0].split("?")[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // keep the raw target when it is not valid percent-encoding
  }
  if (!clean) return null;
  if (clean.startsWith("/")) return path.posix.normalize(clean.slice(1));
  return path.posix.normalize(path.posix.join(path.posix.dirname(fromDoc), clean));
}

export function listMarkdown(root: string, dir: string): string[] {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listMarkdown(root, rel));
    else if (entry.name.toLowerCase().endsWith(".md")) out.push(rel);
  }
  return out.sort();
}

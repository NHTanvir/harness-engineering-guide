import fs from "node:fs";
import path from "node:path";
import { stagedFiles } from "./git.ts";
import type { Finding } from "./types.ts";

export const RELEASE_PATH = "RELEASE.md";

export function globToRegExp(glob: string): RegExp {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      re += glob[i + 2] === "/" ? "(?:.*/)?" : ".*";
      i += glob[i + 2] === "/" ? 2 : 1;
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

export function parseList(s: string): string[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

export interface ReleaseOptions {
  root: string;
  expect?: string[];
  staged?: string[];
}

export function releaseCheck(opts: ReleaseOptions): { findings: Finding[]; expected: string[] } {
  const releaseAbs = path.join(opts.root, RELEASE_PATH);
  const lines = fs.existsSync(releaseAbs) ? fs.readFileSync(releaseAbs, "utf8").split(/\r?\n/) : [];
  let expected = opts.expect ?? [];
  if (!expected.length) {
    const line = lines.find((l) => /^\W*expected files\W*:/i.test(l));
    if (line) expected = parseList(line.slice(line.indexOf(":") + 1).replace(/`/g, ""));
  }
  const findings: Finding[] = [];
  const patterns = expected.map(globToRegExp);
  for (const file of expected.length ? (opts.staged ?? stagedFiles(opts.root)) : []) {
    if (patterns.some((p) => p.test(file))) continue;
    findings.push({ rule: "release-scope", path: file, line: 1, message: "staged file is outside the declared release scope", fix: `unstage it (git restore --staged ${file}) or add it to --expect / the Expected files line` });
  }
  lines.forEach((l, i) => {
    const m = /^\s*[-*+]\s+\[ \]\s+(.*)$/.exec(l);
    if (m) findings.push({ rule: "release-checklist", path: RELEASE_PATH, line: i + 1, message: `open checklist item: ${m[1].trim()}`, fix: "do the step and tick it ([x]), or remove it if it no longer applies" });
  });
  return { findings, expected };
}

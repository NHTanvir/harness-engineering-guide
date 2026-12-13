import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function tmpRepo(files: Record<string, string> = {}): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hg-"));
  writeFiles(root, files);
  return root;
}

export function writeFiles(root: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
}

export function git(root: string, args: string[], date?: string): string {
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: "1" };
  if (date) Object.assign(env, { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
  const r = spawnSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: root, env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${r.stderr}`);
  return r.stdout;
}

export function gitInit(root: string): void {
  git(root, ["init", "-q", "-b", "main"]);
}

export function commitAll(root: string, message: string, date: string): void {
  git(root, ["add", "-A"]);
  git(root, ["commit", "-q", "-m", message], date);
}

export const GOOD: Record<string, string> = {
  "AGENTS.md": "# AGENTS\n\n- [Plans](docs/plans/index.md)\n- [Decisions](docs/decisions/index.md)\n- [Rules](docs/golden-rules.md)\n",
  "docs/plans/index.md": "# Plans\n\n- [Auth](./0001-auth.md)\n",
  "docs/plans/0001-auth.md": "# Auth\n\nStatus: active\n\nTouches `src/auth.ts`.\n",
  "docs/decisions/index.md": "# Decisions\n\n- [DB](0001-db.md)\n",
  "docs/decisions/0001-db.md": "# Use SQLite\n\n**Status:** accepted\n",
  "docs/golden-rules.md": "# Golden rules\n\n- Tests pass. Enforced by: `npm test`\n- Lint is clean.\n  Enforced by: `npm run lint`\n",
  "src/auth.ts": "export const auth = 1;\n",
};

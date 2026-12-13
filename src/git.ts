import { spawnSync } from "node:child_process";

function git(root: string, args: string[]): string | null {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  if (r.error || r.status !== 0) return null;
  return r.stdout;
}

export function isGitRepo(root: string): boolean {
  return git(root, ["rev-parse", "--is-inside-work-tree"])?.trim() === "true";
}

export function lastCommitTime(root: string, rel: string, sinceDays?: number): number | null {
  const args = ["log", "-1", "--format=%ct"];
  if (sinceDays !== undefined) args.push(`--since=${sinceDays}.days`);
  args.push("--", rel);
  const out = git(root, args)?.trim();
  return out ? Number(out) : null;
}

export function stagedFiles(root: string): string[] {
  const out = git(root, ["diff", "--cached", "--name-only", "-z"]);
  return out ? out.split("\0").filter(Boolean) : [];
}

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const TEMPLATE_MAP: [string, string][] = [
  ["AGENTS.md", "AGENTS.md"],
  ["golden-rules.md", "docs/golden-rules.md"],
  ["docs/architecture/index.md", "docs/architecture/index.md"],
  ["docs/plans/index.md", "docs/plans/index.md"],
  ["docs/decisions/index.md", "docs/decisions/index.md"],
  ["docs/quality/index.md", "docs/quality/index.md"],
  ["workflows/harness.yml", ".github/workflows/harness.yml"],
  ["workflows/drift.yml", ".github/workflows/harness-drift.yml"],
];

export function templatesDir(): string {
  return fileURLToPath(new URL("../templates/", import.meta.url));
}

export interface InitAction {
  path: string;
  action: "create" | "skip";
  lines: number;
}

export function projectName(root: string): string {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    if (typeof pkg.name === "string" && pkg.name) return pkg.name;
  } catch {
    // no readable package.json: fall back to the folder name
  }
  return path.basename(path.resolve(root));
}

export function init(root: string, dryRun: boolean, tplDir = templatesDir()): InitAction[] {
  const name = projectName(root);
  const actions: InitAction[] = [];
  for (const [src, dest] of TEMPLATE_MAP) {
    const content = fs.readFileSync(path.join(tplDir, src), "utf8").replaceAll("{{name}}", name);
    const abs = path.join(root, dest);
    const lines = content.split("\n").length;
    if (fs.existsSync(abs)) {
      actions.push({ path: dest, action: "skip", lines });
      continue;
    }
    actions.push({ path: dest, action: "create", lines });
    if (dryRun) continue;
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, { flag: "wx" });
  }
  return actions;
}

import type { Finding } from "./types.ts";

export type Format = "text" | "json" | "github" | "markdown";
export const FORMATS: Format[] = ["text", "json", "github", "markdown"];

function ghEscape(s: string, prop = false): string {
  let out = s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  if (prop) out = out.replace(/:/g, "%3A").replace(/,/g, "%2C");
  return out;
}

function mdCell(s: string): string {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function formatFindings(findings: Finding[], format: Format, title = "harness-guide"): string {
  if (format === "json") return JSON.stringify(findings, null, 2);
  if (format === "github") {
    return findings
      .map((f) => `::warning file=${ghEscape(f.path, true)},line=${f.line},title=${f.rule}::${ghEscape(`${f.message} — fix: ${f.fix}`)}`)
      .join("\n");
  }
  if (format === "markdown") {
    if (!findings.length) return `### ${title}\n\nNo findings.`;
    const rows = findings.map((f) => `| ${f.rule} | \`${mdCell(f.path)}:${f.line}\` | ${mdCell(f.message)} | ${mdCell(f.fix)} |`);
    return [`### ${title}`, "", `${findings.length} finding(s).`, "", "| Rule | Where | Problem | Fix |", "| --- | --- | --- | --- |", ...rows].join("\n");
  }
  return findings.map((f) => `${f.rule} ${f.path}:${f.line} ${f.message} — fix: ${f.fix}`).join("\n");
}

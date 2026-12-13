import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { loadContext } from "./context.ts";
import { init } from "./init.ts";
import { parseList, releaseCheck } from "./release.ts";
import { FORMATS, type Format, formatFindings } from "./report.ts";
import { RULES, runRules } from "./rules/index.ts";
import { driftFindings, findDrift, isoDate } from "./rules/h008-drift.ts";

const HELP = `harness-guide — harness engineering for AI coding agents

Usage:
  harness-guide init [--dry-run]            scaffold AGENTS.md, docs/ and CI (never overwrites)
  harness-guide check [--rules H001,H002]   run the harness rules
  harness-guide drift [--days 30]           list docs older than the code they reference
  harness-guide release-check [--expect "CHANGELOG.md,package.json"]
  harness-guide rules                       list rule ids

Options:
  --root <dir>       repository root (default: current directory)
  --format <f>       text | json | github | markdown (default: text)
  --json             same as --format json
  -h, --help         show this help
  -v, --version      show the version

Exit codes: 0 clean, 1 findings, 2 usage error.`;

function version(): string {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  return pkg.version;
}

export interface Io {
  out: (s: string) => void;
  err: (s: string) => void;
}

const defaultIo: Io = { out: (s) => process.stdout.write(`${s}\n`), err: (s) => process.stderr.write(`${s}\n`) };

export function main(argv: string[], io: Io = defaultIo): number {
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(argv);
  } catch (e) {
    io.err(`error: ${(e as Error).message}\n\n${HELP}`);
    return 2;
  }
  const { values, positionals } = parsed;
  if (values.version) {
    io.out(version());
    return 0;
  }
  const cmd = positionals[0];
  if (values.help || !cmd) {
    io.out(HELP);
    return cmd || values.help ? 0 : 2;
  }
  const format = (values.json ? "json" : values.format) as Format;
  if (!FORMATS.includes(format)) {
    io.err(`error: unknown format "${values.format}" (use ${FORMATS.join(", ")})`);
    return 2;
  }
  const root = path.resolve(values.root);
  if (!fs.existsSync(root)) {
    io.err(`error: root not found: ${root}`);
    return 2;
  }
  const emit = (findings: ReturnType<typeof runRules>, title: string, cleanMsg: string): number => {
    const text = formatFindings(findings, format, title);
    if (text) io.out(text);
    else if (format === "text") io.out(cleanMsg);
    return findings.length ? 1 : 0;
  };

  switch (cmd) {
    case "init": {
      const actions = init(root, Boolean(values["dry-run"]));
      if (format === "json") io.out(JSON.stringify(actions, null, 2));
      else {
        for (const a of actions) io.out(a.action === "create" ? `${values["dry-run"] ? "would create" : "created"} ${a.path} (+${a.lines} lines)` : `skip ${a.path} (exists, not overwritten)`);
        if (!values["dry-run"]) io.out("next: edit the placeholders, then run `harness-guide check`");
      }
      return 0;
    }
    case "check": {
      const only = values.rules ? parseList(values.rules).map((r) => r.toUpperCase()) : undefined;
      const unknown = only?.filter((r) => !RULES.some((x) => x.id === r)) ?? [];
      if (unknown.length) {
        io.err(`error: unknown rule(s): ${unknown.join(", ")}`);
        return 2;
      }
      return emit(runRules(loadContext(root), only), "harness-guide check", "harness-guide check: no findings");
    }
    case "drift": {
      const days = values.days === undefined ? undefined : Number(values.days);
      if (days !== undefined && (!Number.isInteger(days) || days <= 0)) {
        io.err("error: --days must be a positive whole number");
        return 2;
      }
      const entries = findDrift(loadContext(root), days);
      if (format === "markdown") {
        const head = `### harness-guide drift${days ? ` (code changed in the last ${days} days)` : ""}`;
        if (!entries.length) io.out(`${head}\n\nNo drifted docs.`);
        else {
          io.out([head, "", "| Doc | Last doc commit | Newest code commit | Referenced paths |", "| --- | --- | --- | --- |", ...entries.map((e) => `| \`${e.doc}\` | ${isoDate(e.docTime)} | ${isoDate(e.codeTime)} | ${e.paths.map((p) => `\`${p}\``).join(", ")} |`)].join("\n"));
        }
        return entries.length ? 1 : 0;
      }
      return emit(driftFindings(entries), "harness-guide drift", "harness-guide drift: no drifted docs");
    }
    case "release-check": {
      const expect = values.expect ? parseList(values.expect) : undefined;
      if (!expect?.length && !fs.existsSync(path.join(root, "RELEASE.md"))) {
        io.err('error: pass --expect "file,glob" or add RELEASE.md with an "Expected files:" line');
        return 2;
      }
      const { findings } = releaseCheck({ root, expect });
      return emit(findings, "harness-guide release-check", "harness-guide release-check: staged files and checklist look good");
    }
    case "rules": {
      for (const r of RULES) io.out(`${r.id}  ${r.title}`);
      return 0;
    }
    default:
      io.err(`error: unknown command "${cmd}"\n\n${HELP}`);
      return 2;
  }
}

function parse(argv: string[]) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    strict: true,
    options: {
      root: { type: "string", default: "." },
      format: { type: "string", default: "text" },
      json: { type: "boolean" },
      "dry-run": { type: "boolean" },
      rules: { type: "string" },
      days: { type: "string" },
      expect: { type: "string" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
}

function isMain(): boolean {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMain()) process.exitCode = main(process.argv.slice(2));

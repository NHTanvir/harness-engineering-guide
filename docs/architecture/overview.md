# Overview

`harness-guide` has no runtime dependencies. Git is called through `spawnSync` with argument arrays.

## Flow

1. `src/cli.ts` parses arguments with `node:util` `parseArgs` and picks a command.
2. `src/context.ts` loads `AGENTS.md` and every `docs/**/*.md` file into memory.
3. `src/rules/index.ts` runs the rules in `src/rules/`, one file per rule, each returning findings.
4. `src/report.ts` turns findings into text, JSON, GitHub annotations or a Markdown table.

## Helpers

- `src/markdown.ts` — link, code span and heading extraction by regex; skips code fences and HTML comments.
- `src/git.ts` — last commit time per path (optionally limited by `--since`) and staged files.
- `src/init.ts` — copies `templates/` into the target repo; never overwrites; `--dry-run` writes nothing.
- `src/release.ts` — staged files against expected globs, plus open `- [ ]` items in `RELEASE.md`.

## A finding

Every finding has `rule`, `path`, `line`, `message` and `fix`. The fix is written for an agent to act on without asking.

## Exit codes

0 clean, 1 findings, 2 usage error.

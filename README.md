# harness-engineering-guide: harness engineering for AI coding agents — guide, scaffold and checker

Harness engineering you can run — a short English guide, a one-command repo scaffold and a checker that keeps AGENTS.md and docs honest.

```
npx harness-engineering-guide init --dry-run
npx harness-engineering-guide check          # fix hints in every finding
npx harness-engineering-guide drift --days 30
```

## What it does

- **Guide** — eight short English pages in [`guide/`](guide/01-what-is-harness-engineering.md), one per concept. Each ends with "Do this in your repo" and the rule id that verifies it.
- **`init`** — writes an `AGENTS.md` map, `docs/{architecture,plans,decisions,quality}/index.md`, `docs/golden-rules.md`, a CI workflow and a weekly drift workflow. `--dry-run` first; it never overwrites a file.
- **`check`** — eight rules over `AGENTS.md` and `docs/**/*.md`. Every finding says how to fix it, so an agent can repair its own harness.
- **`drift`** — lists docs whose referenced code changed after the doc's last commit.
- **`release-check`** — fails when staged files fall outside the declared release scope, or `RELEASE.md` has open `- [ ]` items.

## Install

Requires Node 22.18 or newer and git. No runtime dependencies.

The npm package is not published yet. Until it is, run from a clone:

```
git clone https://github.com/NHTanvir/harness-engineering-guide
cd harness-engineering-guide
npm ci && npm run build
node dist/cli.js check --root /path/to/your/repo
```

Once published, `npx harness-engineering-guide <command>` works, and the `harness-guide` binary is installed with `npm i -D harness-engineering-guide`.

## Usage

```
harness-guide init [--dry-run]
harness-guide check [--rules H001,H002] [--format text|json|github|markdown]
harness-guide drift [--days 30] [--format markdown]
harness-guide release-check [--expect "CHANGELOG.md,package.json"]
harness-guide rules
```

Common options: `--root <dir>` (default: current directory), `--json` (same as `--format json`).
Exit codes: `0` clean, `1` findings, `2` usage error.

Example finding:

```
H002 docs/plans/0003-auth.md:14 broken link ../architecture/auth.md — fix: create the file or update the link
```

`--format json` prints `[{rule, path, line, message, fix}]`. `--format github` prints `::warning file=…,line=…::` annotations for pull requests.

## Rules

| Id | Checks | Guide |
| --- | --- | --- |
| H001 | `AGENTS.md` exists and is at most 150 lines (aim for 100) | [03](guide/03-agents-md-as-a-map.md) |
| H002 | Every relative link resolves | [05](guide/05-agent-readable-docs.md) |
| H003 | Each `docs/*/` folder has an `index.md` that links every page in it | [05](guide/05-agent-readable-docs.md) |
| H004 | Plans in `docs/plans/` carry `Status: draft\|active\|done` | [02](guide/02-repo-as-system-of-record.md) |
| H005 | Decisions in `docs/decisions/` have a numbered file name and a `Status:` line | [02](guide/02-repo-as-system-of-record.md) |
| H006 | Each item in `docs/golden-rules.md` names its enforcing command in backticks | [04](guide/04-mechanical-enforcement.md) |
| H007 | No orphan docs: every page is reachable by links from `AGENTS.md` | [03](guide/03-agents-md-as-a-map.md) |
| H008 | No drift: a doc is not older (by git) than the code paths it references | [06](guide/06-entropy-and-drift.md) |

`release-check` is separate from these rules; see [guide page 08](guide/08-release-gates.md).

## In CI

`init` writes `.github/workflows/harness.yml` (runs `check --format github` on pull requests) and `.github/workflows/harness-drift.yml` (weekly drift report in the job summary; report only, no pull requests). Both check out full history, which drift needs.

## How it compares

[deusyu/harness-engineering](https://github.com/deusyu/harness-engineering) is a deep Chinese study archive of the same ideas: six concept notes, about 40 translations and practice logs, published as a VitePress site. It is the better choice if you read Chinese and want the background and commentary. This project is an English kit: a short guide and checks you run on your own repo. Details: [docs/vs-deusyu-harness-engineering.md](docs/vs-deusyu-harness-engineering.md).

Both build on OpenAI's "Harness Engineering" post. The guide here restates its ideas in my own words.

## What it does not do

No code linting (your linters stay yours), no code parsing (drift uses paths in docs plus git dates), no agent orchestration, no auto-PR bot, no hosted dashboard.

## Develop

```
npm ci
npm test            # node:test, runs the TypeScript sources directly
npm run typecheck
npm run self-check  # this repo passes its own check
```

## License

MIT

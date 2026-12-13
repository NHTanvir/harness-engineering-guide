# AGENTS.md — {{name}}

This file is a map, not a manual. Read it first, then open only the pages you need.
Keep it under 100 lines: when a section grows, move it into `docs/` and leave a link.

## Purpose

<!-- Three lines: what this repo does, who uses it, what "done" means for a change. -->

## Map of the docs

- [Architecture](docs/architecture/index.md) — how the system is put together and why.
- [Plans](docs/plans/index.md) — work in flight; each plan has `Status: draft|active|done`.
- [Decisions](docs/decisions/index.md) — numbered decision records with a `Status:` line.
- [Quality](docs/quality/index.md) — known gaps, flaky areas, tech debt.
- [Golden rules](docs/golden-rules.md) — the few rules that always apply, each with the check that enforces it.

## Commands

Edit these to match the project. An agent runs them before it says a change is done.

- Build: `npm run build`
- Test: `npm test`
- Lint: `npm run lint`
- Harness check: `npx harness-engineering-guide check`

## Where new docs go

- A design or how-it-works page → `docs/architecture/`, then link it from that folder's `index.md`.
- A multi-step piece of work → `docs/plans/NNNN-short-name.md` with `Status: draft`.
- A choice between options → `docs/decisions/NNNN-short-name.md` with `Status: proposed`.
- A known problem you are not fixing now → `docs/quality/`.

Every new page must be linked from its folder `index.md`, or `harness-guide check` reports it as an orphan.

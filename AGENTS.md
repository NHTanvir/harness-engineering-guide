# AGENTS.md — harness-engineering-guide

This file is a map. Read it first, then open only the pages you need.

## Purpose

A TypeScript CLI (`harness-guide`) plus an English guide for setting up a repo so AI coding agents work reliably in it.
Users run `init` to scaffold, `check` to lint the harness, `drift` for stale docs, `release-check` before tagging.
A change is done when tests, typecheck and the self-check all pass.

## Map of the docs

- [Architecture](docs/architecture/index.md) — how the CLI is laid out.
- [FAQ](docs/faq/index.md) — short answers to common questions.
- [Golden rules](docs/golden-rules.md) — rules for this repo, each with its enforcing check.
- [Comparison with deusyu/harness-engineering](docs/vs-deusyu-harness-engineering.md)
- The user-facing guide lives in `guide/` (eight pages, each ends with "Do this in your repo").

## Commands

- Install: `npm ci`
- Test: `npm test`
- Typecheck: `npm run typecheck`
- Build: `npm run build`
- Harness self-check: `npm run self-check`

## Where new docs go

- How the code works → `docs/architecture/`, linked from its `index.md`.
- A new question users ask → `docs/faq/`, linked from its `index.md`.
- A new rule needs a new `src/rules/hNNN-*.ts`, a test, a guide mention, and a line in the README rules table. v0.1 stays at eight rules.

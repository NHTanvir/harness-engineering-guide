# Changelog

## Unreleased

## 0.1.0

- `harness-guide init` scaffolds `AGENTS.md`, docs folder indexes, golden rules and two GitHub workflows; `--dry-run` writes nothing and existing files are never overwritten.
- `harness-guide check` with eight rules (H001–H008), each finding carrying a fix hint.
- Output formats: text, JSON, GitHub annotations and Markdown.
- `harness-guide drift --days N` reports docs older than the code they reference.
- `harness-guide release-check` checks staged files against the release scope and open items in `RELEASE.md`.
- Eight-page English guide to harness engineering.

# How do I gate a release after the tests pass?

Green tests say the code works. They do not say the release contains only what you meant to ship. Before tagging, check two more things: the staged files match the declared scope, and the release checklist is fully ticked. This was proposed in deusyu/harness-engineering issue 38; `harness-guide release-check` implements it.

## Declare the scope

Either pass it on the command line:

```
harness-guide release-check --expect "CHANGELOG.md,package.json,package-lock.json"
```

or keep a `RELEASE.md` at the repo root:

```
# Release checklist

Expected files: CHANGELOG.md, package.json, package-lock.json

- [ ] Tests pass on CI
- [ ] CHANGELOG entry has today's date
- [ ] Version bumped in package.json
```

Globs work: `*` stays inside one folder, `**` crosses folders (`src/**`).

## What it fails on

- `release-scope`: a staged file (from `git diff --cached`) matches none of the expected patterns. Unstage it or add it to the scope.
- `release-checklist`: a `- [ ]` item is still open in `RELEASE.md`. Do it and tick it, or remove it.

Exit code is 1 on any finding, so an agent or a script can stop before tagging.

## Do this in your repo

- Add `RELEASE.md` with an `Expected files:` line and your real checklist.
- Make `harness-guide release-check` the last step before you tag, after tests are green.

Verified by: `release-check` (separate from the eight `check` rules).

# How do I check my repo is ready for Codex or Claude Code?

Run the checks, then look at how fast a change can move from idea to merge. When agents write most of the code, the bottleneck shifts to review and verification. A harness that is ready keeps both cheap.

## A readiness checklist

- [ ] AGENTS.md exists, under 100 lines, and maps every docs folder. (`H001`, `H007`)
- [ ] Every docs folder has an index; every link resolves. (`H002`, `H003`)
- [ ] Plans and decisions have a status. (`H004`, `H005`)
- [ ] Golden rules each name an enforcing check. (`H006`)
- [ ] No drifted docs, or a weekly report you act on. (`H008`)
- [ ] Build, test and lint commands are in AGENTS.md exactly as typed.
- [ ] CI runs those commands plus `harness-guide check` on every pull request.

## Keep changes small

Small pull requests are easier for people and agents to verify. Ask for one concern per change; split plans into steps an agent can finish and check in one go.

## Make checks fast and trusted

A flaky check trains everyone to re-run until green, and then nobody believes red. Fix or quarantine flaky tests and record them in `docs/quality/` so the agent knows.

## Annotate pull requests

`harness-guide check --format github` prints workflow annotations, so findings appear on the changed lines in the pull request.

## Do this in your repo

```
npx harness-engineering-guide check --format github
```

Add it to CI (the `init` workflow already does).

Verified by: all of `H001`–`H008`.

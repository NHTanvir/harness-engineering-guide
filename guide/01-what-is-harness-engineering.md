# What is harness engineering?

Harness engineering is the work of shaping a repository so an AI coding agent can do reliable work in it without a human steering every step. The agent is the engine; the harness is everything around it: the map it reads first, the docs it can trust, the checks that catch it when it drifts, and the gates a change must pass before it ships.

The term comes from OpenAI's "Harness Engineering" post, which describes building software where agents write most of the code and people design the environment. [deusyu/harness-engineering](https://github.com/deusyu/harness-engineering) collects that material, with translations and commentary, in Chinese. This guide restates the core ideas in plain English and pairs each one with a check you can run.

## The six ideas in one paragraph each

1. **The repo is the system of record.** If a fact is not in the repo, the agent does not know it. Slack threads, wikis and people's heads do not count. (Page 02)
2. **AGENTS.md is a map, not a manual.** A short entry file points to deeper docs; it does not try to hold everything. (Page 03)
3. **Enforce rules mechanically.** A rule written only in prose will be broken. A rule backed by a lint, test or CI job holds. (Page 04)
4. **Write for agent readability.** Docs are indexed, linked, dated by git and small enough to load on demand. (Page 05)
5. **Fight entropy on a schedule.** Docs rot as code moves. Find stale docs regularly instead of waiting for an agent to trust one. (Page 06)
6. **Keep throughput high with cheap, trusted gates.** Small changes, fast checks, and a release gate that verifies scope after tests go green. (Pages 07 and 08)

## Why it matters

An agent copies what it sees. If the repo has three ways to handle errors, it picks one at random. If a doc describes last year's architecture, it builds on last year's architecture. Harness engineering removes those traps so the agent's output gets more predictable as the repo grows, not less.

## Do this in your repo

```
npx harness-engineering-guide init --dry-run
npx harness-engineering-guide init
npx harness-engineering-guide check
```

Verified by: all rules, `H001`–`H008`.

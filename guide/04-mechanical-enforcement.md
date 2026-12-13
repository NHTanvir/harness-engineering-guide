# How do I stop AI agents copying bad patterns in my codebase?

Write fewer rules, and back each one with a check that runs every time. Prose rules rot and get skipped; a lint rule or a failing test does not. An agent that breaks a mechanical rule finds out in seconds and fixes it. An agent that breaks a prose rule finds out never.

## Golden rules

Keep a short list in `docs/golden-rules.md`, one rule per list item. Each rule names its enforcer:

```
- No direct database access outside `src/db/`. Enforced by: `npm run lint` (no-restricted-imports)
- Every public function has a test. Enforced by: `npm run test:coverage`
- Docs stay linked and current. Enforced by: `npx harness-engineering-guide check`
```

If you cannot name a check, you have two honest options: write the check, or delete the rule. A rule with no check teaches the agent that rules are optional.

## Tag the bad examples

When legacy code breaks a golden rule and you cannot fix it now, record it in `docs/quality/` with the path and what not to copy. Agents look for examples; tell them which examples are traps.

## Make error messages teach

A lint message like "import not allowed" makes the agent guess. "Import from `src/db/` only inside `src/repositories/`; move this query to a repository" lets it repair the code itself. The same idea drives `harness-guide check`: every finding ends with `fix:`.

## Do this in your repo

- Give every golden rule an `Enforced by:` with a real command in backticks.
- Add the project's own linters to CI; `harness-guide` does not lint your code, only your harness.

Verified by: `H006` (each golden rule names its check).

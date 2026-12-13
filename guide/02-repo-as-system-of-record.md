# How do I make the repo the system of record?

An agent starts every task with no memory. What it can read in the repo is all it knows. So anything that shapes how code should be written must live in the repo, versioned with the code it describes.

## What belongs in the repo

- **Architecture**: the main parts, how data moves between them, and why it is shaped that way. `docs/architecture/`.
- **Plans**: multi-step work in flight, with a status so an agent knows whether to follow it. `docs/plans/`.
- **Decisions**: choices between options, numbered, with a status. Accepted decisions are not edited; they are superseded. `docs/decisions/`.
- **Known problems**: areas that are flaky, legacy or not to be copied. `docs/quality/`.
- **Golden rules**: the handful of rules that always apply, each with its enforcing check. `docs/golden-rules.md`.

## What does not count

A decision made in chat, a wiki page nobody links, a rule a senior engineer repeats in review. If it matters, write it down where the agent will find it, in the same pull request that makes it true.

## Plans and decisions need a status

A plan without a status is dangerous: the agent cannot tell an abandoned idea from the current plan. Put one line near the top:

```
Status: draft | active | done
```

Decisions get a number in the file name (`0004-use-postgres.md`) and a `Status:` line such as `proposed`, `accepted`, `superseded` or `deprecated`.

## Do this in your repo

- Move the decisions and plans that live outside the repo into `docs/decisions/` and `docs/plans/`.
- Add a `Status:` line to every plan and decision.

Verified by: `H004` (plan status), `H005` (decision number and status).

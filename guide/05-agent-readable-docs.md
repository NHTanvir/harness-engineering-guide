# How do I make repo docs an AI agent can trust?

An agent trusts a doc when it can find it, follow it, and tell that it is current. Each of those can be checked.

## Findable: indexes and links

- Every folder under `docs/` has an `index.md` that links each page in the folder with a one-line summary.
- Every page is reachable by following links from AGENTS.md. A page nobody links is a page no agent reads, and one that quietly goes stale.

## Followable: links that resolve

A broken relative link is a dead end mid-task. The agent either stops or guesses. Keep every relative link pointing at a file that exists; when you move or delete a page, fix the links in the same change.

## Current: dated by git, not by hand

Hand-written "last updated" lines lie. Git does not. `harness-guide` compares a doc's last commit with the last commit of the code paths it mentions (see page 06).

## Small pages

One topic per page. An agent loads a 60-line page about the auth flow; it skims and misreads a 2,000-line architecture document.

## Reference code by path

Write `src/auth/session.ts`, in backticks or as a link, when a doc describes that file. It helps the reader, and it lets the drift check connect the doc to the code.

## Do this in your repo

- Add the missing `index.md` files and list every page.
- Fix or remove broken links.
- Link or delete orphan pages.

Verified by: `H002` (links resolve), `H003` (folder indexes), `H007` (no orphans).

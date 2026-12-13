# How long should AGENTS.md be?

Short. Aim for under 100 lines; `harness-guide check` fails at 150. AGENTS.md is read at the start of almost every task, so every line costs context on every run. Its job is to point the agent at the right page, not to be the page.

## What goes in it

1. **Purpose** — three lines: what the repo does, who uses it, what "done" means.
2. **Map of the docs** — one link per docs folder, with a one-line summary.
3. **Commands** — build, test, lint, and the harness check, exactly as typed.
4. **Golden rules link** — not the rules themselves, a link.
5. **Where new docs go** — so the agent files new knowledge in the right place.

## What does not go in it

Long style guides, API details, onboarding stories, lists of every module. Move each into a page under `docs/` and link it. When a section of AGENTS.md grows past a screen, that is the signal to split it.

## Signs your AGENTS.md is a manual, not a map

- It has more than a few headings with long prose under each.
- It repeats what the code or a linter already says.
- People edit it often, but nobody links to it from anywhere.

## Do this in your repo

- Run `harness-guide check --rules H001`. If it fails, the fix hint names the largest section to move out.
- Make sure every docs folder is linked from AGENTS.md.

Verified by: `H001` (length), `H007` (every doc reachable from AGENTS.md).

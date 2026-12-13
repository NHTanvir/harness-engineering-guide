# harness-engineering-guide vs deusyu/harness-engineering

Both projects are about harness engineering, the agent-first practice described in OpenAI's "Harness Engineering" post. They do different jobs.

| | [deusyu/harness-engineering](https://github.com/deusyu/harness-engineering) | harness-engineering-guide |
| --- | --- | --- |
| What it is | A study archive published as a VitePress site | A CLI plus an eight-page guide |
| Language | Chinese first; `README.en.md` is the English entry | English |
| Depth | Six concept notes, about 40 translations and practice logs | One short page per concept |
| Runs on your repo | No | `init`, `check` (8 rules), `drift`, `release-check` |
| Size | 211 files, 34.9 MB (checked 2026-12-13) | Small CLI with no runtime dependencies |

## Choose deusyu/harness-engineering when

You read Chinese and want the deep archive: translations, commentary and the history of the ideas.

## Choose harness-engineering-guide when

You want to set up and keep an agent-ready repo in English, with checks that run in CI and tell the agent how to fix what they find.

The release-scope gate here (`release-check`) implements the idea proposed in deusyu/harness-engineering issue 38: after tests go green, check the release checklist and the staged files again.

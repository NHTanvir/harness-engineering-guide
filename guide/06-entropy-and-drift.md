# How do I keep docs from going stale?

Assume they will, and look for it on a schedule. Code changes every day; docs change when someone remembers. The gap is entropy, and an agent that trusts a stale doc builds on it with full confidence.

## How drift is detected

`harness-guide` uses a simple, explainable signal, with no code parsing:

1. For each doc, collect the repo paths it references: backticked paths like `src/billing/` and relative links to non-Markdown files that exist.
2. Find the doc's last commit date and the newest commit to any of those paths.
3. If the code changed after the doc, report the doc, both dates and the paths.

This finds candidates, not certainties. A code change may not affect what the doc says. The fix is to re-read and either update the doc or commit a small touch that confirms it is still right.

## Run it two ways

- In `check` as rule `H008`, over all history.
- As a report: `harness-guide drift --days 30` lists only drift caused by code changed in the last 30 days, which keeps the list short enough to act on.

`init` adds `.github/workflows/harness-drift.yml`, a weekly job that writes the report to the job summary. It does not open pull requests and does not fail; a person or an agent picks it up from there.

CI needs full history for dates to mean anything: use `fetch-depth: 0` on checkout.

## Do this in your repo

- Reference code by path in your docs so drift can be measured.
- Turn on the weekly drift workflow and clear the list once a week.

Verified by: `H008` (drift).

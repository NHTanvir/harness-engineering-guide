# Golden rules

The few rules that apply to every change. Each rule names the command, lint or CI job
that enforces it. A rule with no check is a wish: add the check or drop the rule.

Replace the commands below with your project's own.

- Every change keeps the test suite green. Enforced by: `npm test`
- Code follows the project's lint and format rules. Enforced by: `npm run lint`
- Docs stay linked, indexed and current. Enforced by: `npx harness-engineering-guide check`

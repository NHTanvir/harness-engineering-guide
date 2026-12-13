# Golden rules

- No runtime dependencies; only `node:` built-ins in `src/`. Enforced by: `npm run build` (bundle smoke run in CI) and review of `package.json`
- Every rule has a test and every finding has a fix hint. Enforced by: `npm test`
- Source stays erasable TypeScript so Node can run it directly. Enforced by: `npm run typecheck` (erasableSyntaxOnly)
- This repo passes its own harness check. Enforced by: `npm run self-check`

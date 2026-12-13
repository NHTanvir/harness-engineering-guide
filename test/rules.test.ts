import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { loadContext } from "../src/context.ts";
import { runRules } from "../src/rules/index.ts";
import { GOOD, tmpRepo, writeFiles } from "./helpers.ts";

function check(files: Record<string, string>, rule?: string) {
  return runRules(loadContext(tmpRepo(files)), rule ? [rule] : undefined);
}

test("good fixture has no findings", () => {
  assert.deepEqual(check(GOOD), []);
});

test("h001 agents md missing", () => {
  const { "AGENTS.md": _, ...rest } = GOOD;
  const f = check(rest, "H001");
  assert.equal(f.length, 1);
  assert.match(f[0].fix, /harness-guide init/);
});

test("h001 agents md over limit names the biggest section", () => {
  const body = `${GOOD["AGENTS.md"]}\n## Small\n\nx\n\n## Huge\n\n${"line\n".repeat(160)}`;
  const f = check({ ...GOOD, "AGENTS.md": body }, "H001");
  assert.equal(f.length, 1);
  assert.equal(f[0].rule, "H001");
  assert.match(f[0].message, /limit 150/);
  assert.match(f[0].fix, /section "Huge"/);
});

test("h002 broken link has fix hint and line number", () => {
  const plan = "# Auth\n\nStatus: draft\n\nSee [arch](../architecture/auth.md) and [site](https://example.com) and [top](#auth).\n";
  const f = check({ ...GOOD, "docs/plans/0001-auth.md": plan }, "H002");
  assert.equal(f.length, 1);
  assert.equal(f[0].path, "docs/plans/0001-auth.md");
  assert.equal(f[0].line, 5);
  assert.equal(f[0].message, "broken link ../architecture/auth.md");
  assert.equal(f[0].fix, "create the file or update the link");
});

test("h002 ignores links inside code fences and html comments", () => {
  const plan = "# Auth\n\nStatus: done\n\n```\n[x](missing.md)\n```\n<!-- [y](gone.md) -->\n";
  assert.deepEqual(check({ ...GOOD, "docs/plans/0001-auth.md": plan }, "H002"), []);
});

test("h003 index missing entry", () => {
  const f = check({ ...GOOD, "docs/plans/0002-billing.md": "# Billing\n\nStatus: draft\n" }, "H003");
  assert.equal(f.length, 1);
  assert.equal(f[0].path, "docs/plans/index.md");
  assert.match(f[0].message, /0002-billing\.md/);
});

test("h003 folder without index", () => {
  const f = check({ ...GOOD, "docs/quality/debt.md": "# Debt\n" }, "H003");
  assert.equal(f.length, 1);
  assert.match(f[0].message, /docs\/quality\/ has no index\.md/);
});

test("h004 plan without status", () => {
  const f = check({ ...GOOD, "docs/plans/0001-auth.md": "# Auth\n\nNo status here.\n" }, "H004");
  assert.equal(f.length, 1);
  assert.match(f[0].fix, /Status: draft/);
  const bad = check({ ...GOOD, "docs/plans/0001-auth.md": "# Auth\n\nStatus: someday\n" }, "H004");
  assert.equal(bad[0].line, 3);
});

test("h005 decision needs number and status", () => {
  const f = check({ ...GOOD, "docs/decisions/index.md": "- [x](db.md)\n", "docs/decisions/db.md": "# DB\n" }, "H005");
  assert.deepEqual(f.map((x) => x.message).sort(), ["decision file name has no number", "decision has no Status line"]);
});

test("h006 golden rule without check", () => {
  const rules = "# Golden rules\n\n- Tests pass. Enforced by: `npm test`\n- Be nice to the codebase.\n- Fill later: `TODO`\n";
  const f = check({ ...GOOD, "docs/golden-rules.md": rules }, "H006");
  assert.deepEqual(f.map((x) => x.line), [4, 5]);
  assert.match(f[0].fix, /Enforced by/);
});

test("h007 orphan doc", () => {
  const f = check({ ...GOOD, "docs/random.md": "# Notes\n" }, "H007");
  assert.equal(f.length, 1);
  assert.equal(f[0].path, "docs/random.md");
});

test("rules read CRLF files", () => {
  const root = tmpRepo(GOOD);
  writeFiles(root, { "docs/plans/0001-auth.md": "# Auth\r\n\r\nStatus: active\r\n" });
  assert.deepEqual(runRules(loadContext(root)), []);
  assert.ok(fs.existsSync(path.join(root, "AGENTS.md")));
});

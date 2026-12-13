import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { main } from "../src/cli.ts";
import { init } from "../src/init.ts";
import { globToRegExp } from "../src/release.ts";
import { formatFindings } from "../src/report.ts";
import type { Finding } from "../src/types.ts";
import { GOOD, tmpRepo } from "./helpers.ts";

function run(args: string[]) {
  const out: string[] = [];
  const err: string[] = [];
  const code = main(args, { out: (s) => out.push(s), err: (s) => err.push(s) });
  return { code, out: out.join("\n"), err: err.join("\n") };
}

test("init dry run writes nothing", () => {
  const root = tmpRepo();
  const actions = init(root, true);
  assert.ok(actions.length >= 8);
  assert.ok(actions.every((a) => a.action === "create"));
  assert.deepEqual(fs.readdirSync(root), []);
});

test("init creates layout and never overwrites", () => {
  const root = tmpRepo({ "AGENTS.md": "# mine\n" });
  const actions = init(root, false);
  assert.equal(actions.find((a) => a.path === "AGENTS.md")?.action, "skip");
  assert.equal(fs.readFileSync(path.join(root, "AGENTS.md"), "utf8"), "# mine\n");
  for (const p of ["docs/golden-rules.md", "docs/plans/index.md", "docs/decisions/index.md", "docs/architecture/index.md", "docs/quality/index.md", ".github/workflows/harness.yml"]) {
    assert.ok(fs.existsSync(path.join(root, p)), p);
  }
  assert.ok(init(root, false).every((a) => a.action === "skip"));
});

test("fresh init passes check and AGENTS.md stays under 100 lines", () => {
  const root = tmpRepo();
  init(root, false);
  const r = run(["check", "--root", root]);
  assert.equal(r.code, 0, r.out);
  assert.ok(fs.readFileSync(path.join(root, "AGENTS.md"), "utf8").split("\n").length <= 100);
});

const sample: Finding[] = [{ rule: "H002", path: "docs/plans/0003-auth.md", line: 14, message: "broken link ../architecture/auth.md", fix: "create the file or update the link" }];

test("github and json formats", () => {
  assert.equal(formatFindings(sample, "text"), "H002 docs/plans/0003-auth.md:14 broken link ../architecture/auth.md — fix: create the file or update the link");
  assert.deepEqual(JSON.parse(formatFindings(sample, "json")), sample);
  assert.equal(formatFindings(sample, "github"), "::warning file=docs/plans/0003-auth.md,line=14,title=H002::broken link ../architecture/auth.md — fix: create the file or update the link");
  assert.match(formatFindings(sample, "markdown"), /\| H002 \|/);
});

test("cli exit codes and json output", () => {
  const root = tmpRepo({ ...GOOD, "docs/orphan.md": "# x\n" });
  const r = run(["check", "--root", root, "--json"]);
  assert.equal(r.code, 1);
  assert.equal(JSON.parse(r.out)[0].rule, "H007");
  assert.equal(run(["check", "--root", tmpRepo(GOOD)]).code, 0);
  assert.equal(run(["bogus"]).code, 2);
  assert.equal(run(["check", "--format", "xml"]).code, 2);
  assert.equal(run(["check", "--rules", "H999"]).code, 2);
  assert.equal(run(["release-check", "--root", tmpRepo()]).code, 2);
  assert.equal(run(["drift", "--days", "0"]).code, 2);
});

test("glob matching", () => {
  assert.ok(globToRegExp("src/**").test("src/a/b.ts"));
  assert.ok(globToRegExp("**/*.md").test("README.md"));
  assert.ok(!globToRegExp("*.json").test("dir/package.json"));
});

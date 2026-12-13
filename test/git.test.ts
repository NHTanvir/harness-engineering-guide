import assert from "node:assert/strict";
import { test } from "node:test";
import { loadContext } from "../src/context.ts";
import { findDrift } from "../src/rules/h008-drift.ts";
import { runRules } from "../src/rules/index.ts";
import { releaseCheck } from "../src/release.ts";
import { GOOD, commitAll, git, gitInit, tmpRepo, writeFiles } from "./helpers.ts";

test("h008 drift detected from git dates", () => {
  const root = tmpRepo(GOOD);
  gitInit(root);
  commitAll(root, "start", "2026-01-01T00:00:00Z");
  writeFiles(root, { "src/auth.ts": "export const auth = 2;\n" });
  commitAll(root, "change code", "2026-02-01T00:00:00Z");
  const f = runRules(loadContext(root), ["H008"]);
  assert.equal(f.length, 1);
  assert.equal(f[0].path, "docs/plans/0001-auth.md");
  assert.equal(f[0].line, 5);
  assert.match(f[0].message, /2026-01-01 but src\/auth\.ts changed 2026-02-01/);
});

test("h008 quiet when doc is newer and outside git", () => {
  assert.deepEqual(runRules(loadContext(tmpRepo(GOOD)), ["H008"]), []);
  const root = tmpRepo(GOOD);
  gitInit(root);
  commitAll(root, "start", "2026-01-01T00:00:00Z");
  writeFiles(root, { "src/auth.ts": "x\n" });
  commitAll(root, "code", "2026-02-01T00:00:00Z");
  writeFiles(root, { "docs/plans/0001-auth.md": "# Auth\n\nStatus: done\n\nTouches `src/auth.ts` again.\n" });
  commitAll(root, "doc", "2026-03-01T00:00:00Z");
  assert.deepEqual(findDrift(loadContext(root)), []);
});

test("drift --days ignores old code changes", () => {
  const root = tmpRepo(GOOD);
  gitInit(root);
  commitAll(root, "start", "2020-01-01T00:00:00Z");
  writeFiles(root, { "src/auth.ts": "x\n" });
  commitAll(root, "code", "2020-02-01T00:00:00Z");
  assert.equal(findDrift(loadContext(root)).length, 1);
  assert.equal(findDrift(loadContext(root), 30).length, 0);
});

test("release check unexpected staged file", () => {
  const root = tmpRepo({ "CHANGELOG.md": "a\n", "package.json": "{}\n", "src/x.ts": "1\n" });
  gitInit(root);
  git(root, ["add", "CHANGELOG.md", "package.json", "src/x.ts"]);
  const { findings } = releaseCheck({ root, expect: ["CHANGELOG.md", "package.json"] });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "release-scope");
  assert.equal(findings[0].path, "src/x.ts");
  assert.equal(releaseCheck({ root, expect: ["CHANGELOG.md", "package.json", "src/**"] }).findings.length, 0);
});

test("release check open checklist item", () => {
  const release = "# Release\n\nExpected files: `CHANGELOG.md, package.json`\n\n- [x] Tests pass\n- [ ] Changelog dated\n";
  const root = tmpRepo({ "RELEASE.md": release, "CHANGELOG.md": "a\n" });
  gitInit(root);
  git(root, ["add", "CHANGELOG.md"]);
  const { findings, expected } = releaseCheck({ root });
  assert.deepEqual(expected, ["CHANGELOG.md", "package.json"]);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "release-checklist");
  assert.equal(findings[0].line, 6);
  assert.match(findings[0].message, /Changelog dated/);
});

import type { Context, Finding, Rule } from "../types.ts";
import { h001 } from "./h001-agents-length.ts";
import { h002 } from "./h002-links.ts";
import { h003 } from "./h003-folder-index.ts";
import { h004 } from "./h004-plan-status.ts";
import { h005 } from "./h005-decision-status.ts";
import { h006 } from "./h006-golden-rules.ts";
import { h007 } from "./h007-orphans.ts";
import { h008 } from "./h008-drift.ts";

export const RULES: Rule[] = [h001, h002, h003, h004, h005, h006, h007, h008];

export function runRules(ctx: Context, only?: string[]): Finding[] {
  const rules = only?.length ? RULES.filter((r) => only.includes(r.id)) : RULES;
  return rules.flatMap((r) => r.check(ctx));
}

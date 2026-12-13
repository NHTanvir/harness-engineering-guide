export interface Finding {
  rule: string;
  path: string;
  line: number;
  message: string;
  fix: string;
}

export interface Doc {
  path: string;
  text: string;
  lines: string[];
}

export interface Context {
  root: string;
  docs: Doc[];
  agentsPath: string;
}

export interface Rule {
  id: string;
  title: string;
  check(ctx: Context): Finding[];
}

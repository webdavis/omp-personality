import type { UsageEntry } from "./usage-entry.ts";

export type CommandProblem =
  | { kind: "scope not taken"; word: string; flag: string; usage: readonly UsageEntry[] }
  | { kind: "both scopes"; flags: readonly string[]; usage: readonly UsageEntry[] }
  | { kind: "words not taken"; word: string; words: readonly string[]; usage: readonly UsageEntry[] };

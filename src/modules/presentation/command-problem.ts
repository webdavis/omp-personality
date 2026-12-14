import type { UsageEntry } from "./usage-entry.ts";

export type CommandProblem =
  | { kind: "unknown subcommand"; word: string; usage: readonly UsageEntry[] }
  | { kind: "scope not taken"; word: string; flag: string; usage: readonly UsageEntry[] }
  | { kind: "both scopes"; flags: readonly string[]; usage: readonly UsageEntry[] };

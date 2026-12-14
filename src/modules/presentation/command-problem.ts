import type { UsageEntry } from "./usage-entry.ts";

export type CommandProblem = { kind: "unknown subcommand"; word: string; usage: readonly UsageEntry[] };

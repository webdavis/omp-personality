import type { UsageEntry } from "./usage-entry.ts";

export interface Summary {
  inUse: string | undefined;
  names: readonly string[];
  usage: readonly UsageEntry[];
}

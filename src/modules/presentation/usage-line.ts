import { commandOf } from "./command-words.ts";
import type { UsageEntry } from "./usage-entry.ts";

export function usageLineOf(usage: readonly UsageEntry[]): string {
  return `Usage: ${usage.map(({ word }) => commandOf(word)).join(", ")}.`;
}

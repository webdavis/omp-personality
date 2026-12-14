import type { UsageEntry } from "./usage-entry.ts";

export function usageLineOf(usage: readonly UsageEntry[]): string {
  return `Usage: ${usage.map(({ word }) => ["/personality", word].filter(Boolean).join(" ")).join(", ")}.`;
}

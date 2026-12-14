import { commandOf } from "./command-words.ts";
import type { UsageEntry } from "./usage-entry.ts";

export function usageLineOf(usage: readonly UsageEntry[]): string {
  return `Usage: ${usage.map(usageOf).join(", ")}.`;
}

function usageOf({ word = "<name>", flags }: UsageEntry): string {
  return flags.length ? `${commandOf(word)} [${flags.join(" | ")}]` : commandOf(word);
}

import { commandOf } from "./command-words.ts";
import type { UsageEntry } from "./usage-entry.ts";

export function usageLineOf(usage: readonly UsageEntry[]): string {
  return `Usage: ${usage.map(usageOf).join(", ")}.`;
}

function usageOf({ word = "<name>", flags, takesName }: UsageEntry): string {
  const command = takesName ? `${commandOf(word)} <name>` : commandOf(word);
  return flags.length ? `${command} [${flags.join(" | ")}]` : command;
}

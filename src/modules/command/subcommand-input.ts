import type { UsageEntry } from "../presentation/usage-entry.ts";
import type { Scope } from "./scope.ts";

export interface SubcommandInput {
  words: string[];
  scope: Scope | undefined;
  usage: readonly UsageEntry[];
}

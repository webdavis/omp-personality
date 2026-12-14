import type { UsageEntry } from "../presentation/usage-entry.ts";
import type { Scope } from "../personality/scope.ts";

export interface SubcommandInput {
  words: string[];
  scope: Scope | undefined;
  usage: readonly UsageEntry[];
}

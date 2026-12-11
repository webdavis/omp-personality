import type { Personality } from "../catalog/personality.ts";
import type { Defaults } from "../settings/resolved-settings.ts";
import { DEFAULT_OF_SCOPE, type Scope } from "../settings/settings.ts";

const SCOPES: readonly Scope[] = ["project", "user"];

export function missingDefaultsOf(defaults: Defaults, personalities: readonly Personality[]): string[] {
  return SCOPES.flatMap((scope) => {
    const name = defaults[scope];
    if (name === undefined || personalities.some((personality) => personality.name === name)) return [];
    return [`omp-personality: there is no personality named "${name}", so ${DEFAULT_OF_SCOPE[scope]} is skipped.`];
  });
}

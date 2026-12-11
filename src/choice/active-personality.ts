import type { Personality } from "../catalog/personality.ts";
import type { Defaults } from "../settings/resolved-settings.ts";
import type { Choice } from "./choice.ts";

export interface Candidates {
  choice: Choice;
  personalities: readonly Personality[];
  defaults?: Defaults;
}

export function activePersonalityOf({ choice, personalities, defaults = {} }: Candidates): Personality | undefined {
  const named = (name: string | undefined) => personalities.find((personality) => personality.name === name);
  if (choice && "name" in choice) return named(choice.name);
  if (choice) return undefined;
  return named(defaults.project) ?? named(defaults.user);
}

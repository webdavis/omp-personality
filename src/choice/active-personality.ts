import type { Personality } from "../catalog/personality.ts";
import type { Defaults } from "../settings/resolved-settings.ts";
import type { Choice } from "./choice.ts";
import { matchesModel } from "./model-glob.ts";

export interface Candidates {
  choice: Choice;
  personalities: readonly Personality[];
  defaults?: Defaults;
  model?: string;
}

export function activePersonalityOf({
  choice,
  personalities,
  defaults = {},
  model,
}: Candidates): Personality | undefined {
  const named = (name: string | undefined) => personalities.find((personality) => personality.name === name);
  const forModel = () => personalities.find(({ models = [] }) => models.some((glob) => matchesModel(glob, model!)));
  if (choice && "name" in choice) return named(choice.name);
  if (choice) return undefined;
  return named(defaults.project) ?? forModel() ?? named(defaults.user);
}

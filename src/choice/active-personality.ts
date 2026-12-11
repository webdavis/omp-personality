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
  const forModel = (fromProject: boolean) =>
    personalities.find(
      ({ source, models = [] }) =>
        (source === "project") === fromProject &&
        models.some((glob) => model !== undefined && matchesModel(glob, model)),
    );
  if (choice && "name" in choice) return named(choice.name);
  if (choice) return undefined;
  return forModel(true) ?? named(defaults.project) ?? forModel(false) ?? named(defaults.user);
}

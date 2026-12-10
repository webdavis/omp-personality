import type { Personality, Source } from "../catalog/personality.ts";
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
  const forModel = (from: Source) =>
    personalities.find(
      ({ source, models = [] }) =>
        source === from && models.some((glob) => model !== undefined && matchesModel(glob, model)),
    );
  if (choice && "name" in choice) return named(choice.name);
  if (choice) return undefined;
  return (
    forModel("project") ?? named(defaults.project) ?? forModel("user") ?? named(defaults.user) ?? forModel("bundled")
  );
}

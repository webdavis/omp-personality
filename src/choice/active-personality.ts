import type { Personality } from "../catalog/personality.ts";
import type { Choice } from "./choice.ts";

export interface Candidates {
  choice: Choice;
  personalities: readonly Personality[];
}

export function activePersonalityOf({ choice, personalities }: Candidates): Personality | undefined {
  return personalities.find((personality) => choice && "name" in choice && personality.name === choice.name);
}

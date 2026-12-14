import type { Personality } from "./personality.ts";

export interface PersonalitySelector {
  select(): Promise<Personality | undefined>;
}

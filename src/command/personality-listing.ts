import type { ListedPersonality } from "./listed-personality.ts";

export interface PersonalityListing {
  list(): ListedPersonality[];
}

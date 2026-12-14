import type { Place } from "./place.ts";

export interface ListedPersonality {
  name: string;
  description: string | undefined;
  place: Place;
  path: string;
}

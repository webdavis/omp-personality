import type { Personality } from "../personality/personality.ts";

export interface PersonalityStore {
  retrieve(name: string): Promise<Personality | undefined>;
}

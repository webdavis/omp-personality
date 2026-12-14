import type { Personality } from "../../../src/modules/personality/personality.ts";
import type { PersonalityStore } from "../../../src/modules/selection/personality-store.ts";

export class PersonalityStoreStub implements PersonalityStore {
  constructor(private readonly personalities: readonly Personality[]) {}

  async retrieve(name: string): Promise<Personality | undefined> {
    return this.personalities.find((personality) => personality.name === name);
  }
}

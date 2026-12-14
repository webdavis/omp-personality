import type { Personality } from "../../../src/personality/personality.ts";
import type { PersonalitySelector } from "../../../src/personality/personality-selector.ts";

export class PersonalitySelectorStub implements PersonalitySelector {
  constructor(public selected: Personality | undefined) {}

  async select(): Promise<Personality | undefined> {
    return this.selected;
  }
}

import type { Personality } from "../../../src/modules/personality/personality.ts";
import type { PersonalitySelector } from "../../../src/modules/personality/personality-selector.ts";

export class PersonalitySelectorStub implements PersonalitySelector {
  constructor(public selected: Personality | undefined) {}

  async select(): Promise<Personality | undefined> {
    return this.selected;
  }
}

import type { Personality } from "../personality/personality.ts";
import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { PersonalityScope } from "./personality-scope.ts";
import type { PersonalityStore } from "./personality-store.ts";

export class ScopedPersonalitySelector implements PersonalitySelector {
  constructor(
    private readonly scope: PersonalityScope,
    private readonly store: PersonalityStore,
  ) {}

  async select(): Promise<Personality | undefined> {
    const answer = await this.scope.answer();
    if (typeof answer !== "object") return undefined;
    return this.store.retrieve(answer.name);
  }
}

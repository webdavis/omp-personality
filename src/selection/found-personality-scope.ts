import type { PersonalityScope } from "./personality-scope.ts";
import type { PersonalityStore } from "./personality-store.ts";
import type { ScopeAnswer } from "./scope-answer.ts";

export class FoundPersonalityScope implements PersonalityScope {
  constructor(
    private readonly scope: PersonalityScope,
    private readonly store: PersonalityStore,
  ) {}

  async answer(): Promise<ScopeAnswer> {
    const answer = await this.scope.answer();
    if (typeof answer !== "object" || (await this.store.retrieve(answer.name))) return answer;
    return undefined;
  }
}

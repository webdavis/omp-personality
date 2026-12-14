import type { PersonalityScope } from "./personality-scope.ts";
import type { ScopeAnswer } from "./scope-answer.ts";

export class CompositePersonalityScope implements PersonalityScope {
  constructor(private readonly scopes: readonly PersonalityScope[]) {}

  async answer(): Promise<ScopeAnswer> {
    for (const scope of this.scopes) {
      const answer = await scope.answer();
      if (typeof answer === "object") return answer;
    }
    return undefined;
  }
}

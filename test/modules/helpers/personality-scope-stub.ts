import type { PersonalityScope } from "../../../src/selection/personality-scope.ts";
import type { ScopeAnswer } from "../../../src/selection/scope-answer.ts";

export class PersonalityScopeStub implements PersonalityScope {
  constructor(private readonly answered: ScopeAnswer) {}

  async answer(): Promise<ScopeAnswer> {
    return this.answered;
  }
}

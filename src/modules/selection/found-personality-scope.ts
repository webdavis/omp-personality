import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { PersonalityScope } from "./personality-scope.ts";
import type { PersonalityStore } from "./personality-store.ts";
import type { ScopeAnswer } from "./scope-answer.ts";

export class FoundPersonalityScope implements PersonalityScope {
  constructor(
    private readonly scope: PersonalityScope,
    private readonly store: PersonalityStore,
    private readonly reporter: ProblemReporter,
  ) {}

  answer(): Promise<ScopeAnswer> {
    return this.scope.answer();
  }
}

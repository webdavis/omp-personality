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

  async answer(): Promise<ScopeAnswer> {
    const answer = await this.scope.answer();
    if (typeof answer !== "object" || (await this.store.retrieve(answer.name))) return answer;
    this.reporter.report({ kind: "missing name", name: answer.name });
    return undefined;
  }
}

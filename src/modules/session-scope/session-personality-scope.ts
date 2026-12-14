import type { PersonalityScope } from "../selection/personality-scope.ts";
import type { ScopeAnswer } from "../selection/scope-answer.ts";
import type { SessionHistory } from "./session-history.ts";

export class SessionPersonalityScope implements PersonalityScope {
  constructor(private readonly history: SessionHistory) {}

  async answer(): Promise<ScopeAnswer> {
    return this.history.latest() as { name: string };
  }
}

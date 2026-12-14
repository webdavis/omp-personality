import type { ScopeAnswer } from "./scope-answer.ts";

export interface PersonalityScope {
  answer(): Promise<ScopeAnswer>;
}

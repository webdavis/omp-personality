import type { Scope } from "../personality/scope.ts";
import type { Question } from "./question.ts";

export interface CreateOutput {
  question(name: string): Question;
  template(): string;
  notCreated(name: string): void;
  declined(name: string): void;
  created(name: string, scope?: Scope): void;
}

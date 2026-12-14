import type { Question } from "./question.ts";

export interface CreateOutput {
  question(name: string): Question;
  template(): string;
  notCreated(name: string): void;
}

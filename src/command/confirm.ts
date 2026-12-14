import type { Question } from "../presentation/question.ts";

export interface Confirm {
  ask(question: Question): Promise<boolean | "no screen">;
}

import type { Confirm } from "../../../src/command/confirm.ts";
import type { Question } from "../../../src/presentation/question.ts";

export class ConfirmStub implements Confirm {
  readonly questions: Question[] = [];

  constructor(private readonly answer: boolean | "no screen" = true) {}

  async ask(question: Question): Promise<boolean | "no screen"> {
    this.questions.push(question);
    return this.answer;
  }
}

import type { Confirm } from "../../../src/modules/command/confirm.ts";
import type { Question } from "../../../src/modules/presentation/question.ts";

export class ConfirmStub implements Confirm {
  readonly questions: Question[] = [];

  constructor(private readonly answer: boolean | "no screen" = true) {}

  async ask(question: Question): Promise<boolean | "no screen"> {
    this.questions.push(question);
    return this.answer;
  }
}

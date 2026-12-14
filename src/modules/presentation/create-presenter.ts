import type { CreateOutput } from "./create-output.ts";
import type { MessageView } from "./message-view.ts";
import type { Question } from "./question.ts";

export class CreatePresenter implements CreateOutput {
  constructor(private readonly view: MessageView) {}

  question(name: string): Question {
    return {
      title: `omp-personality: create ${name}?`,
      message: `There is no personality named ${name}. Create it and open it in your editor?`,
    };
  }
}

import type { Scope } from "../personality/scope.ts";
import type { CreateOutput } from "./create-output.ts";
import type { MessageView } from "./message-view.ts";
import type { Question } from "./question.ts";

const TEMPLATE = [
  "---",
  "reminder: One line the model reads beside each of your messages.",
  "description: What this personality is for, shown in the picker.",
  "---",
  "## Voice",
  "<!-- How replies sound: plain, warm, dry, formal. -->",
  "",
  "## Length",
  "<!-- How long replies are, and when to go longer. -->",
  "",
  "## Habits",
  "<!-- What to always do, and what never to do. -->",
  "",
].join("\n");

const CHOSEN_FOR = {
  session: "set for this session",
  project: "this project's personality",
  user: "your personality in every project",
};

export class CreatePresenter implements CreateOutput {
  constructor(private readonly view: MessageView) {}

  template(): string {
    return TEMPLATE;
  }

  created(name: string, scope?: Scope): void {
    this.view.info(`omp-personality: ${name} is created and is now ${CHOSEN_FOR[scope ?? "session"]}.`);
  }

  notCreated(name: string): void {
    this.view.info(`omp-personality: ${name} is not created, so nothing changes.`);
  }

  declined(name: string): void {
    this.view.info(`omp-personality: ${name} was not created.`);
  }

  question(name: string): Question {
    return {
      title: `omp-personality: create ${name}?`,
      message: `There is no personality named ${name}. Create it and open it in your editor?`,
    };
  }
}

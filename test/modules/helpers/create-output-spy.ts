import type { Scope } from "../../../src/modules/personality/scope.ts";
import type { CreateOutput } from "../../../src/modules/presentation/create-output.ts";
import type { Question } from "../../../src/modules/presentation/question.ts";

export class CreateOutputSpy implements CreateOutput {
  readonly messages: unknown[] = [];

  question(name: string): Question {
    return { title: `create ${name}?`, message: "Create it?" };
  }

  template(): string {
    return "TEMPLATE";
  }

  notCreated(name: string): void {
    this.messages.push({ notCreated: name });
  }

  created(name: string, scope?: Scope): void {
    this.messages.push({ created: name, scope });
  }
}

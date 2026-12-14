import type { Scope } from "../../src/personality/scope.ts";
import type { CreateOutput } from "../../src/presentation/create-output.ts";
import type { Question } from "../../src/presentation/question.ts";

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

  declined(name: string): void {
    this.messages.push({ declined: name });
  }

  created(name: string, scope?: Scope): void {
    this.messages.push({ created: name, scope });
  }
}

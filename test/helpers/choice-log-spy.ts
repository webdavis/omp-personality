import type { Choice } from "../../src/choice/choice.ts";
import type { ChoiceLog } from "../../src/choice/choice-log.ts";

export class ChoiceLogSpy implements ChoiceLog {
  readonly messages: Choice[] = [];

  record(choice: Choice): void {
    this.messages.push(choice);
  }
}

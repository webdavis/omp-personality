import type { ChoiceLog, RecordedChoice } from "../../src/choice/choice.ts";

export class ChoiceLogSpy implements ChoiceLog {
  readonly messages: RecordedChoice[] = [];

  record(choice: RecordedChoice): void {
    this.messages.push(choice);
  }
}

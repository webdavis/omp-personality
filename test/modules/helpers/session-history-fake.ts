import type { RecordedChoice } from "../../../src/modules/session-scope/recorded-choice.ts";
import type { SessionHistory } from "../../../src/modules/session-scope/session-history.ts";

export class SessionHistoryFake implements SessionHistory {
  constructor(readonly choices: RecordedChoice[] = []) {}

  latest(): RecordedChoice | undefined {
    return this.choices.at(-1);
  }

  record(choice: RecordedChoice): void {
    this.choices.push(choice);
  }
}

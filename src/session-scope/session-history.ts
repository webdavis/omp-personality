import type { RecordedChoice } from "./recorded-choice.ts";

export interface SessionHistory {
  latest(): RecordedChoice | undefined;
  record(choice: RecordedChoice): void;
}

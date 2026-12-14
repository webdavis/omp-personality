import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { RecordedChoice } from "../session-scope/recorded-choice.ts";
import type { SessionHistory } from "../session-scope/session-history.ts";

const CHOICE_ENTRY = "omp-personality";

export class OmpSessionHistory implements SessionHistory {
  constructor(
    private readonly context: OmpContext,
    private readonly omp: Pick<ExtensionAPI, "appendEntry">,
  ) {}

  latest(): RecordedChoice | undefined {
    const entry = this.context
      .current()
      .sessionManager.getBranch()
      .findLast((each) => each.type === "custom" && each.customType === CHOICE_ENTRY);
    return entry && "data" in entry ? (entry.data as RecordedChoice) : undefined;
  }

  record(choice: RecordedChoice): void {
    this.omp.appendEntry(CHOICE_ENTRY, choice);
  }
}

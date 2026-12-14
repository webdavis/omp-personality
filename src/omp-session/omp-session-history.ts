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
    for (const entry of this.context.current().sessionManager.getBranch().toReversed())
      if (entry.type === "custom" && entry.customType === CHOICE_ENTRY && isRecordedChoice(entry.data))
        return entry.data;
    return undefined;
  }

  record(choice: RecordedChoice): void {
    this.omp.appendEntry(CHOICE_ENTRY, choice);
  }
}

function isRecordedChoice(data: unknown): data is RecordedChoice {
  if (typeof data !== "object" || data === null) return false;
  const { name, off, previous } = data as Record<string, unknown>;
  if (off === true) return name === undefined && (previous === undefined || typeof previous === "string");
  return typeof name === "string";
}

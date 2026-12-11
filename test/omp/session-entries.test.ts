import { expect, test } from "bun:test";
import { CHOICE_ENTRY, choiceOf } from "../../src/choice/session-entries.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "omp still gives back a recorded choice in the entries of the session's branch",
  async () => {
    const { SessionManager } = await import("@oh-my-pi/pi-coding-agent/session/session-manager");
    const session = SessionManager.inMemory(import.meta.dir);

    session.appendCustomEntry(CHOICE_ENTRY, { off: true, previous: "terse" });

    expect(choiceOf(session.getBranch())).toEqual({ off: true, previous: "terse" });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

import { expect, test } from "bun:test";
import { CHOICE_ENTRY, choiceOf } from "../../../src/choice/session-entries.ts";

test("is the latest choice recorded in the session's entries", () => {
  const entries = [
    { type: "custom", customType: CHOICE_ENTRY, data: { name: "terse" } },
    { type: "message" },
    { type: "custom", customType: "another-extension", data: { name: "friendly" } },
    { type: "custom", customType: CHOICE_ENTRY, data: { off: true, previous: "terse" } },
    { type: "message" },
  ];

  expect(choiceOf(entries)).toEqual({ off: true, previous: "terse" });
});

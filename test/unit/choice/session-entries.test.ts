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

test.each([
  ["text", "terse"],
  ["a name that is not text", { name: 7 }],
  ["off that is not true", { off: "yes" }],
  ["a previous name that is not text", { off: true, previous: 7 }],
])("skips a recorded choice holding %s", (_, data) => {
  const entries = [
    { type: "custom", customType: CHOICE_ENTRY, data: { name: "terse" } },
    { type: "custom", customType: CHOICE_ENTRY, data },
  ];

  expect(choiceOf(entries)).toEqual({ name: "terse" });
});

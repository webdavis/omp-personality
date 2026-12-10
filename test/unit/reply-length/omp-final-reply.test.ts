import { expect, test } from "bun:test";
import { finalReplyOf } from "../../../src/reply-length/omp-final-reply.ts";

test("reads the text of the last reply the agent wrote", () => {
  const messages = [
    { role: "user", content: "Rename the file." },
    { role: "assistant", content: [{ type: "text", text: "Which file?" }] },
    { role: "user", content: "notes.md" },
    { role: "assistant", content: [{ type: "text", text: "Renamed notes.md." }] },
  ];

  expect(finalReplyOf(messages as never)).toBe("Renamed notes.md.");
});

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

test("reads only the reply's text, leaving out the agent's thinking and tool calls", () => {
  const messages = [
    {
      role: "assistant",
      content: [
        { type: "thinking", thinking: "The user wants the file renamed." },
        { type: "text", text: "Renaming it." },
        { type: "toolCall", id: "1", name: "bash", arguments: { command: "mv notes.md todo.md" } },
        { type: "text", text: "Done." },
      ],
    },
  ];

  expect(finalReplyOf(messages as never)).toBe("Renaming it.\nDone.");
});

test("reads no reply when the agent wrote none", () => {
  const messages = [{ role: "user", content: "Rename the file." }];

  expect(finalReplyOf(messages as never)).toBeUndefined();
});

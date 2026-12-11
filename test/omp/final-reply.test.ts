import { expect, test } from "bun:test";
import type { MockResponse } from "@oh-my-pi/pi-ai/providers/mock";
import { finalReplyOf } from "../../src/reply-length/omp-final-reply.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 10_000;

test(
  "omp ends a run with the agent's messages, its final reply's text last, apart from its thinking and tool calls",
  async () => {
    const { run } = await makeSUT();

    const messages = await run([
      {
        content: [
          { type: "thinking", thinking: "The user wants the file renamed." },
          "Renaming it.",
          { type: "toolCall", name: "rename", arguments: { from: "notes.md", to: "todo.md" } },
        ],
      },
      { content: [{ type: "thinking", thinking: "Done." }, "Renamed notes.md to todo.md."] },
    ]);

    expect(finalReplyOf(messages)).toBe("Renamed notes.md to todo.md.");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function makeSUT() {
  const { Agent } = await import("@oh-my-pi/pi-agent-core");
  const { createMockModel } = await import("@oh-my-pi/pi-ai/providers/mock");
  const run = async (responses: MockResponse[]) => {
    const mock = createMockModel({ responses });
    const agent = new Agent({
      initialState: { model: mock.model, systemPrompt: [], tools: [] },
      streamFn: mock.stream,
    });
    const { promise, resolve } = Promise.withResolvers<never>();
    agent.subscribe((event) => {
      if (event.type === "agent_end") resolve(event.messages as never);
    });
    await agent.prompt("Rename the file.");
    return promise;
  };
  return { run };
}

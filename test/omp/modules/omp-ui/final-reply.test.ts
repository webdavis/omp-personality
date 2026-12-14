import { expect, test } from "bun:test";
import type { MockResponse } from "@oh-my-pi/pi-ai/providers/mock";
import { OmpContext } from "../../../../src/modules/omp-context/omp-context.ts";
import { OmpReplyCounter } from "../../../../src/modules/omp-ui/omp-reply-counter.ts";
import { OmpFake } from "../../../modules/helpers/omp-fake.ts";
import { ReplyCountSpy } from "../../../modules/helpers/reply-count-spy.ts";
import { StatusRefreshSpy } from "../../../modules/helpers/status-refresh-spy.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 10_000;

test(
  "omp ends a run with the agent's messages, its final reply's text last, apart from its thinking and tool calls",
  async () => {
    const messages = await aRunEndingWith([
      {
        content: [
          { type: "thinking", thinking: "The user wants the file renamed." },
          "Renaming it.",
          { type: "toolCall", name: "rename", arguments: { from: "notes.md", to: "todo.md" } },
        ],
      },
      { content: [{ type: "thinking", thinking: "Done." }, "Renamed notes.md to todo.md."] },
    ]);
    const omp = new OmpFake();
    const meter = new ReplyCountSpy();
    new OmpReplyCounter(new OmpContext(), meter, new StatusRefreshSpy()).register(omp as never);

    await omp.emit("agent_end", { messages });

    expect(meter.replies).toEqual(["Renamed notes.md to todo.md."]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function aRunEndingWith(responses: MockResponse[]): Promise<unknown[]> {
  const { Agent } = await import("@oh-my-pi/pi-agent-core");
  const { createMockModel } = await import("@oh-my-pi/pi-ai/providers/mock");
  const mock = createMockModel({ responses });
  const agent = new Agent({
    initialState: { model: mock.model, systemPrompt: [], tools: [] },
    streamFn: mock.stream,
  });
  const { promise, resolve } = Promise.withResolvers<unknown[]>();
  agent.subscribe((event) => {
    if (event.type === "agent_end") resolve(event.messages as unknown[]);
  });
  await agent.prompt("Rename the file.");
  return promise;
}

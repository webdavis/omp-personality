import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpReplyCounter } from "../../../src/modules/omp-ui/omp-reply-counter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { ReplyCountSpy } from "../helpers/reply-count-spy.ts";
import { StatusRefreshSpy } from "../helpers/status-refresh-spy.ts";

test("counts the last reply the main agent wrote when its run ends", async () => {
  const { omp, meter } = makeSUT();

  await omp.emit("agent_end", {
    messages: [
      { role: "user", content: "Rename the file." },
      { role: "assistant", content: [{ type: "text", text: "Which file?" }] },
      { role: "user", content: "notes.md" },
      { role: "assistant", content: [{ type: "text", text: "Renamed notes.md." }] },
    ],
  });

  expect(meter.replies).toEqual(["Renamed notes.md."]);
});

test("counts only the reply's text, leaving out the agent's thinking and tool calls", async () => {
  const { omp, meter } = makeSUT();

  await omp.emit("agent_end", {
    messages: [
      {
        role: "assistant",
        content: [
          { type: "thinking", thinking: "The user wants the file renamed." },
          { type: "text", text: "Renaming it." },
          { type: "toolCall", id: "1", name: "bash", arguments: { command: "mv notes.md todo.md" } },
          { type: "text", text: "Done." },
        ],
      },
    ],
  });

  expect(meter.replies).toEqual(["Renaming it.\nDone."]);
});

test("counts no subagent's reply", async () => {
  const { omp, meter } = makeSUT();
  omp.agentKind = "sub";

  await omp.emit("agent_end", { messages: [aReply("Renamed notes.md.")] });

  expect(meter.replies).toEqual([]);
});

test("counts no reply while the run goes on", async () => {
  const { omp, meter } = makeSUT();

  await omp.emit("agent_end", { messages: [aReply("Renamed notes.md.")], willContinue: true });

  expect(meter.replies).toEqual([]);
});

test("counts nothing when the run ends without a reply", async () => {
  const { omp, meter } = makeSUT();

  await omp.emit("agent_end", { messages: [{ role: "user", content: "Rename the file." }] });

  expect(meter.replies).toEqual([]);
});

test.each(["error", "aborted"])(
  "counts no reply whose stop reason is %p, still refreshing the status chip",
  async (stopReason) => {
    const { omp, meter, status } = makeSUT();

    await omp.emit("agent_end", { messages: [{ ...aReply("Renamed no"), stopReason }] });

    expect([meter.replies, status.refreshes]).toEqual([[], 1]);
  },
);

test("refreshes the status chip after the main agent's run, counted or not", async () => {
  const { omp, status } = makeSUT();

  await omp.emit("agent_end", { messages: [aReply("Renamed notes.md.")] });
  await omp.emit("agent_end", { messages: [aReply("Renaming it.")], willContinue: true });

  expect(status.refreshes).toBe(2);
});

test("hands over omp's context when the main agent's run ends, so the chip can be drawn before any session starts", async () => {
  const { omp, context } = makeSUT();

  await omp.emit("agent_end", { messages: [aReply("Renamed notes.md.")] });

  expect(context.current().cwd).toBe("/repo");
});

function aReply(text: string) {
  return { role: "assistant", content: [{ type: "text", text }] };
}

function makeSUT() {
  const omp = new OmpFake();
  const meter = new ReplyCountSpy();
  const status = new StatusRefreshSpy();
  const context = new OmpContext();
  const sut = new OmpReplyCounter(context, meter, status);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpReplyCounter");
  return { omp, meter, status, context };
}

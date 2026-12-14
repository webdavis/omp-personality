import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpSessionEvents } from "../../../src/modules/omp-ui/omp-session-events.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { ResettableSpy } from "../helpers/resettable-spy.ts";
import { StatusRefreshSpy } from "../helpers/status-refresh-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("hands over omp's context when a session starts", async () => {
  const { omp, context } = makeSUT();
  omp.cwd = "/elsewhere";

  await omp.emit("session_start");

  expect(context.current().cwd).toBe("/elsewhere");
});

test.each(["session_switch", "session_branch", "session_tree", "session_shutdown"])(
  "hands over omp's context on %s",
  async (event) => {
    const { omp, context } = makeSUT();
    omp.cwd = "/elsewhere";

    await omp.emit(event);

    expect(context.current().cwd).toBe("/elsewhere");
  },
);

test("resets for a new session when one starts or omp switches to another, not on a branch or tree move", async () => {
  const { omp, resettable } = makeSUT();

  for (const event of ["session_start", "session_switch", "session_branch", "session_tree"]) await omp.emit(event);

  expect(resettable.resets).toBe(2);
});

test("leaves the main agent's context and warnings alone on a subagent's session events", async () => {
  const { omp, context, resettable } = makeSUT();
  await omp.emit("session_start");
  omp.agentKind = "sub";
  omp.cwd = "/subagent";

  for (const event of ["session_start", "session_switch", "session_branch", "session_tree", "session_shutdown"])
    await omp.emit(event);

  expect([context.current().cwd, resettable.resets]).toEqual(["/repo", 1]);
});

test("refreshes the status chip on every session event but the end", async () => {
  const { omp, status } = makeSUT();

  for (const event of ["session_start", "session_switch", "session_branch", "session_tree", "session_shutdown"])
    await omp.emit(event);

  expect(status.refreshes).toBe(4);
});

test("refreshes the status chip with omp's context before each of the main agent's turns, not a subagent's", async () => {
  const { omp, context, status } = makeSUT();
  omp.cwd = "/moved";

  await omp.emit("before_agent_start", { systemPrompt: [] });
  omp.agentKind = "sub";
  await omp.emit("before_agent_start", { systemPrompt: [] });

  expect([context.current().cwd, status.refreshes]).toEqual(["/moved", 1]);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  const resettable = new ResettableSpy();
  const status = new StatusRefreshSpy();
  const sut = new OmpSessionEvents(context, [resettable], status);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpSessionEvents");
  return { omp, context, resettable, status };
}

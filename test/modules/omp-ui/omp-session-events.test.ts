import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpSessionEvents } from "../../../src/modules/omp-ui/omp-session-events.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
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

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  const sut = new OmpSessionEvents(context);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpSessionEvents");
  return { omp, context };
}

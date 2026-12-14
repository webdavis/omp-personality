import { expect, test } from "bun:test";
import { OmpContext } from "../../../../src/modules/omp-context/omp-context.ts";
import { OmpSessionHistory } from "../../../../src/modules/omp-session/omp-session-history.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "omp's session manager gives back the choices recorded on the session's branch",
  async () => {
    const { SessionManager } = await import("@oh-my-pi/pi-coding-agent/session/session-manager");
    const session = SessionManager.inMemory(import.meta.dir);
    const context = new OmpContext();
    context.update({ sessionManager: session } as never);
    const sut = new OmpSessionHistory(context, {
      appendEntry: (customType: string, data?: unknown) => {
        session.appendCustomEntry(customType, data);
      },
    });

    sut.record({ name: "friendly" });
    sut.record({ off: true, previous: "friendly" });

    expect(sut.latest()).toEqual({ off: true, previous: "friendly" });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

import { expect, test } from "bun:test";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "omp still draws its status line through painters registered for the roles the status line room wraps",
  async () => {
    await import("@oh-my-pi/pi-coding-agent/ui/styles/status/status-line");
    await import("@oh-my-pi/pi-coding-agent/ui/styles/status/top");
    const { painterFor } = await import("@oh-my-pi/pi-tui/term/paint");
    const aStatusLine = (role: string) => ({ kind: "status", props: () => ({ role }) }) as never;

    const anyStatusLine = painterFor(aStatusLine("any.other.role"));

    expect(painterFor(aStatusLine("omp.status"))).not.toBe(anyStatusLine);
    expect(painterFor(aStatusLine("omp.status.top"))).not.toBe(anyStatusLine);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

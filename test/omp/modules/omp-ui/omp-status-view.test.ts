import { expect, test } from "bun:test";
import { OmpContext } from "../../../../src/modules/omp-context/omp-context.ts";
import { OmpStatusView } from "../../../../src/modules/omp-ui/omp-status-view.ts";
import { ProblemReporterSpy } from "../../../modules/helpers/problem-reporter-spy.ts";
import { RoomSpy } from "../../../modules/helpers/room-spy.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "knows the colours of omp's own theme, and no other",
  async () => {
    const { getThemeByName } = await import("@oh-my-pi/pi-coding-agent/ui/theme/service");
    const theme = (await getThemeByName("dark"))!;
    const context = new OmpContext();
    context.update({ hasUI: true, ui: { setStatus: () => {}, theme } } as never);
    const problems = new ProblemReporterSpy();
    const sut = new OmpStatusView(context, new RoomSpy(), problems);

    for (const color of ["accent", "success", "teal"]) sut.show({ labels: ["p: terse"], color });

    expect(problems.problems).toEqual([{ kind: "unknown colour", colour: "teal" }]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

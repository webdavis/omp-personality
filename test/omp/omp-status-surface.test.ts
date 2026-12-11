import { expect, test } from "bun:test";
import { OmpStatusSurface } from "../../src/status/omp-status-surface.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "knows the colours of omp's own theme, and no other",
  async () => {
    const { getThemeByName } = await import("@oh-my-pi/pi-coding-agent/ui/theme/service");
    const theme = (await getThemeByName("dark"))!;
    const sut = new OmpStatusSurface(() => ({ setStatus: () => {}, theme }));

    const known = [sut.knows("accent"), sut.knows("success"), sut.knows("teal")];

    expect(known).toEqual([true, true, false]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

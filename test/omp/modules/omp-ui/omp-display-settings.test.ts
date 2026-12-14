import { expect, test } from "bun:test";
import { OmpContext } from "../../../../src/modules/omp-context/omp-context.ts";
import { OmpDisplaySettings } from "../../../../src/modules/omp-ui/omp-display-settings.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "reads the display settings omp has saved for this plugin",
  async () => {
    const loader = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/loader");
    const context = new OmpContext();
    context.update({ cwd: import.meta.dir } as never);
    const sut = new OmpDisplaySettings(context, loader);

    const display = await sut.read();

    expect(display).toEqual({ showStatus: false, statusColor: "success", showReplyLength: true, replyLengthOver: 5 });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

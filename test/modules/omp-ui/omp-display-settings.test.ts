import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpDisplaySettings } from "../../../src/modules/omp-ui/omp-display-settings.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";

test("shows the status chip in accent with the average of the last 5 replies when nothing is set", async () => {
  const { sut } = makeSUT();

  const display = await sut.read();

  expect(display).toEqual({ showStatus: true, statusColor: "accent", showReplyLength: true, replyLengthOver: 5 });
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const loader = new PluginSettingsLoaderStub();
  const sut = new OmpDisplaySettings(context, loader);
  trackForMemoryLeaks(sut, "OmpDisplaySettings");
  return { sut, loader };
}

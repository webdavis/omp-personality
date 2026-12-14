import { expect, test } from "bun:test";
import { OmpStatusRefresher } from "../../../src/modules/omp-ui/omp-status-refresher.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { DisplaySettingsStub } from "../helpers/display-settings-stub.ts";
import { PersonalitySelectorStub } from "../helpers/personality-selector-stub.ts";
import { ReplyAverageStub } from "../helpers/reply-average-stub.ts";
import { StatusOutputSpy } from "../helpers/status-output-spy.ts";

test("presents the personality in use and the average words over as many replies as the settings ask", async () => {
  const terse = { name: "terse", instructions: "Short replies." };
  const display = { showStatus: true, statusColor: "accent", showReplyLength: true, replyLengthOver: 3 };
  const meter = new ReplyAverageStub(120);
  const presenter = new StatusOutputSpy();
  const sut = new OmpStatusRefresher(
    new PersonalitySelectorStub(terse),
    meter,
    new DisplaySettingsStub(display),
    presenter,
  );
  trackForMemoryLeaks(sut, "OmpStatusRefresher");

  await sut.refresh();

  expect([meter.overs, presenter.presented]).toEqual([[3], [[terse, 120, display]]]);
});

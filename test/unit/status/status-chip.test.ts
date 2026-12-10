import { expect, test } from "bun:test";
import { StatusChip } from "../../../src/status/status-chip.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const SHOWN = { showStatus: true, statusColor: "accent" };

test("shows the active personality with the whole label, in the chosen colour", () => {
  const { sut, surface } = makeSUT();

  sut.show("terse", { ...SHOWN, statusColor: "success" });

  expect(surface.messages).toEqual([{ show: { text: "personality: terse", color: "success" } }]);
});

test.each([
  ["no personality is active", undefined, SHOWN],
  ["showStatus is off", "terse", { ...SHOWN, showStatus: false }],
])("hides the chip when %s", (_when, name, settings) => {
  const { sut, surface } = makeSUT();

  sut.show(name, settings);

  expect(surface.messages).toEqual(["clear"]);
});

function makeSUT() {
  const surface = new StatusSurfaceSpy();
  const sut = new StatusChip(surface);
  trackForMemoryLeaks(sut, "StatusChip");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  return { sut, surface };
}

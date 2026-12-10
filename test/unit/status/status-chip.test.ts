import { expect, test } from "bun:test";
import { StatusChip } from "../../../src/status/status-chip.ts";
import { RoomSpy } from "../../helpers/room-spy.ts";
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

test("offers the room every tier, and shortens the chip to the richest tier it has space for", () => {
  const { sut, surface, room } = makeSUT();
  sut.show("terse", SHOWN);

  room.layOut([false, true, true]);

  expect(room.offeredChips()).toEqual({ shown: "p: terse", chips: ["personality: terse", "p: terse", "p: t"] });
  expect(surface.messages).toEqual([
    { show: { text: "personality: terse", color: "accent" } },
    { show: { text: "p: terse", color: "accent" } },
  ]);
});

test("offers the room nothing once the chip is hidden", () => {
  const { sut, room } = makeSUT();
  sut.show("terse", SHOWN);

  sut.show(undefined, SHOWN);

  expect(room.offeredChips()).toBeUndefined();
});

function makeSUT() {
  const surface = new StatusSurfaceSpy();
  const room = new RoomSpy();
  const sut = new StatusChip(surface, room);
  trackForMemoryLeaks(sut, "StatusChip");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  trackForMemoryLeaks(room, "RoomSpy");
  return { sut, surface, room };
}

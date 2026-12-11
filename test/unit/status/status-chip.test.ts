import { expect, test } from "bun:test";
import { StatusChip } from "../../../src/status/status-chip.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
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

test("shows the average reply length after the personality's name", () => {
  const { sut, surface } = makeSUT();

  sut.show("terse", SHOWN, 42);

  expect(surface.messages).toEqual([{ show: { text: "personality: terse · 42w", color: "accent" } }]);
});

test("shows only the average reply length while no personality is in use", () => {
  const { sut, surface } = makeSUT();

  sut.show(undefined, SHOWN, 42);

  expect(surface.messages).toEqual([{ show: { text: "42w", color: "accent" } }]);
});

test("offers the room every tier, and shortens the chip to the richest tier it has space for", () => {
  const { sut, surface, room } = makeSUT();
  sut.show("terse", SHOWN);

  room.layOut([false, false, true, true]);

  expect(room.offeredChips()).toEqual({
    shown: "p: terse",
    chips: ["personality: terse", "personality: terse", "p: terse", "p: t"],
  });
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

test("draws the chip in accent, and warns once, while omp's theme has no colour by the chosen name", () => {
  const { sut, surface, notices } = makeSUT();
  surface.unknownColors = ["teal"];

  sut.show("terse", { ...SHOWN, statusColor: "teal" });
  sut.show("friendly", { ...SHOWN, statusColor: "teal" });

  expect(surface.messages).toEqual([
    { show: { text: "personality: terse", color: "accent" } },
    { show: { text: "personality: friendly", color: "accent" } },
  ]);
  expect(notices.messages).toEqual([
    { warn: "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent." },
  ]);
});

function makeSUT() {
  const surface = new StatusSurfaceSpy();
  const room = new RoomSpy();
  const notices = new NoticesSpy();
  const sut = new StatusChip(surface, room, notices);
  trackForMemoryLeaks(sut, "StatusChip");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  trackForMemoryLeaks(room, "RoomSpy");
  trackForMemoryLeaks(notices, "NoticesSpy");
  return { sut, surface, room, notices };
}

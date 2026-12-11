import { expect, test } from "bun:test";
import { StatusLine } from "../../../src/status/status-line.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
import { RoomSpy } from "../../helpers/room-spy.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const SETTINGS = { status: { showStatus: true, statusColor: "accent" }, replyLength: { show: true, over: 5 } };

test("shows the active personality with the whole label, in the chosen colour", () => {
  const { sut, surface } = makeSUT();

  sut.started({ ...SETTINGS, status: { showStatus: true, statusColor: "success" } }, "terse");

  expect(surface.messages).toEqual([{ show: { text: "personality: terse", color: "success" } }]);
});

test.each([
  ["no personality is active", undefined, SETTINGS],
  ["showStatus is off", "terse", { ...SETTINGS, status: { showStatus: false, statusColor: "accent" } }],
])("hides the chip when %s", (_when, name, settings) => {
  const { sut, surface } = makeSUT();

  sut.started(settings, name);

  expect(surface.messages).toEqual(["clear"]);
});

test("shows the average reply length after the personality's name", () => {
  const { sut, surface } = makeSUT();
  sut.started(SETTINGS, "terse");

  sut.replyCounted(42);

  expect(surface.messages.at(-1)).toEqual({ show: { text: "personality: terse · 42w", color: "accent" } });
});

test("shows only the average reply length while no personality is in use", () => {
  const { sut, surface } = makeSUT();
  sut.started(SETTINGS, undefined);

  sut.replyCounted(42);

  expect(surface.messages.at(-1)).toEqual({ show: { text: "42w", color: "accent" } });
});

test.each([
  [[10, 11], "11w"],
  [[10, 11, 11], "11w"],
  [[10, 10, 11], "10w"],
])("averages the reply lengths to the nearest word: %p gives %s", (lengths, text) => {
  const { sut, surface } = makeSUT();
  sut.started(SETTINGS, undefined);

  for (const words of lengths) sut.replyCounted(words);

  expect(surface.messages.at(-1)).toEqual({ show: { text, color: "accent" } });
});

test("averages only the last replies the saved settings say", () => {
  const { sut, surface } = makeSUT();
  sut.started({ ...SETTINGS, replyLength: { show: true, over: 2 } }, undefined);

  sut.replyCounted(6);
  sut.replyCounted(2);
  sut.replyCounted(4);

  expect(surface.messages.at(-1)).toEqual({ show: { text: "3w", color: "accent" } });
});

test("shows no reply length while the saved settings turn it off", () => {
  const { sut, surface } = makeSUT();
  sut.started({ ...SETTINGS, replyLength: { show: false, over: 5 } }, "terse");

  sut.replyCounted(3);

  expect(surface.messages.at(-1)).toEqual({ show: { text: "personality: terse", color: "accent" } });
});

test("forgets the replies of the session before when a session starts", () => {
  const { sut, surface } = makeSUT();
  sut.started(SETTINGS, "terse");
  sut.replyCounted(3);

  sut.started(SETTINGS, "terse");

  expect(surface.messages.at(-1)).toEqual({ show: { text: "personality: terse", color: "accent" } });
});

test("counts a reply that comes before the session starts", () => {
  const { sut, surface } = makeSUT();

  sut.replyCounted(42);

  expect(surface.messages).toEqual([{ show: { text: "42w", color: "accent" } }]);
});

test("offers the room every tier, and shortens the chip to the richest tier it has space for", () => {
  const { sut, surface, room } = makeSUT();
  sut.started(SETTINGS, "terse");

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

test("shows the chip again in the tier the room last had space for, since the room reports only a change of space", () => {
  const { sut, surface, room } = makeSUT();
  sut.started(SETTINGS, "terse");
  room.layOut([false, false, true, true]);
  sut.personalityChanged(undefined);

  sut.personalityChanged("terse");

  expect(surface.messages.at(-1)).toEqual({ show: { text: "p: terse", color: "accent" } });
});

test("offers the room nothing once the chip is hidden", () => {
  const { sut, room } = makeSUT();
  sut.started(SETTINGS, "terse");

  sut.personalityChanged(undefined);

  expect(room.offeredChips()).toBeUndefined();
});

test("draws the chip in accent, and warns, while omp's theme has no colour by the chosen name", () => {
  const { sut, surface, notices } = makeSUT();
  surface.unknownColors = ["teal"];

  sut.started({ ...SETTINGS, status: { showStatus: true, statusColor: "teal" } }, "terse");

  expect(surface.messages).toEqual([{ show: { text: "personality: terse", color: "accent" } }]);
  expect(notices.messages).toEqual([
    { warn: "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent." },
  ]);
});

function makeSUT() {
  const surface = new StatusSurfaceSpy();
  const room = new RoomSpy();
  const notices = new NoticesSpy();
  const sut = new StatusLine(surface, room, notices);
  trackForMemoryLeaks(sut, "StatusLine");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  trackForMemoryLeaks(room, "RoomSpy");
  trackForMemoryLeaks(notices, "NoticesSpy");
  return { sut, surface, room, notices };
}

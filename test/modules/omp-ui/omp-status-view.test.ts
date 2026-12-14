import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpStatusView } from "../../../src/modules/omp-ui/omp-status-view.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";
import { RoomSpy } from "../helpers/room-spy.ts";

const LABELS = ["personality: terse", "p: terse", "p: t"];

test("puts the longest label on omp's status line in its colour", () => {
  const { sut, omp } = makeSUT();

  sut.show({ labels: LABELS, color: "success" });

  expect(omp.status).toBe("<success>personality: terse</success>");
});

test("takes the chip off omp's status line when hidden", () => {
  const { sut, omp } = makeSUT();
  sut.show({ labels: LABELS, color: "accent" });

  sut.hide();

  expect(omp.status).toBeUndefined();
});

test("draws the chip in accent, reporting it, when its colour is none of omp's theme", () => {
  const { sut, omp, problems } = makeSUT();

  sut.show({ labels: LABELS, color: "mauve" });

  expect(omp.status).toBe("<accent>personality: terse</accent>");
  expect(problems.problems).toEqual([{ kind: "unknown colour", colour: "mauve" }]);
});

test("offers the room its labels and the one shown, watching the room only once", () => {
  const { sut, room } = makeSUT();

  sut.show({ labels: ["p: friendly"], color: "accent" });
  sut.show({ labels: LABELS, color: "accent" });

  expect(room.messages).toEqual(["watch"]);
  expect(room.offeredChips()).toEqual({ shown: "personality: terse", chips: LABELS });
});

test("shows the longest label that fits once the room has laid out the status line", () => {
  const { sut, omp, room } = makeSUT();
  sut.show({ labels: LABELS, color: "accent" });

  room.layOut([false, true, true]);
  sut.show({ labels: LABELS, color: "accent" });

  expect(omp.status).toBe("<accent>p: terse</accent>");
});

test("redraws the chip with the label that fits as soon as the room has laid out the status line", () => {
  const { sut, omp, room } = makeSUT();
  sut.show({ labels: LABELS, color: "success" });

  room.layOut([false, true, true]);

  expect(omp.status).toBe("<success>p: terse</success>");
});

test("offers the room nothing, and stays hidden when it lays out the status line, once hidden", () => {
  const { sut, omp, room } = makeSUT();
  sut.show({ labels: LABELS, color: "accent" });

  sut.hide();
  room.layOut([false, true, true]);

  expect([omp.status, room.offeredChips()]).toEqual([undefined, undefined]);
});

test("shows the shortest label when none fits", () => {
  const { sut, omp, room } = makeSUT();
  sut.show({ labels: LABELS, color: "accent" });

  room.layOut([false, false, false]);

  expect(omp.status).toBe("<accent>p: t</accent>");
});

test("gives omp's status line painters back when omp ends the session", async () => {
  const { sut, omp, room } = makeSUT();
  sut.show({ labels: LABELS, color: "accent" });

  await omp.emit("session_shutdown");

  expect(room.messages).toEqual(["watch", "stopWatching"]);
});

test("keeps fitting the chip to omp's status line when a subagent's session ends", async () => {
  const { sut, omp, room } = makeSUT();
  sut.show({ labels: LABELS, color: "accent" });
  omp.agentKind = "sub";

  await omp.emit("session_shutdown");

  expect(room.messages).toEqual(["watch"]);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const room = new RoomSpy();
  const problems = new ProblemReporterSpy();
  const sut = new OmpStatusView(context, room, problems);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpStatusView");
  return { sut, omp, room, problems };
}

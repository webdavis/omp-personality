import { expect, test } from "bun:test";
import type { StatusDisplay } from "../../../src/modules/presentation/status-display.ts";
import { StatusPresenter } from "../../../src/modules/presentation/status-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { StatusViewSpy } from "../helpers/status-view-spy.ts";

const TERSE = { name: "terse", instructions: "Short replies." };
const DISPLAY: StatusDisplay = { showStatus: true, statusColor: "accent", showReplyLength: true };

test("shows the personality in use, labelled from long to short, in the status colour", () => {
  const { sut, view } = makeSUT();

  sut.present(TERSE, undefined, { ...DISPLAY, statusColor: "success" });

  expect(view.shown).toEqual([{ labels: ["personality: terse", "p: terse", "p: t"], color: "success" }]);
});

test("adds the replies' average words to the longest label", () => {
  const { sut, view } = makeSUT();

  sut.present(TERSE, 120, DISPLAY);

  expect(view.shown).toEqual([
    { labels: ["personality: terse · 120w", "personality: terse", "p: terse", "p: t"], color: "accent" },
  ]);
});

test("shows only the replies' average words while omp's own personality applies", () => {
  const { sut, view } = makeSUT();

  sut.present(undefined, 120, DISPLAY);

  expect(view.shown).toEqual([{ labels: ["120w"], color: "accent" }]);
});

test("hides the status chip while omp's own personality applies and no reply is counted", () => {
  const { sut, view } = makeSUT();

  sut.present(undefined, undefined, DISPLAY);

  expect(view.shown).toEqual(["hidden"]);
});

test("hides the status chip when showStatus is off", () => {
  const { sut, view } = makeSUT();

  sut.present(TERSE, 120, { ...DISPLAY, showStatus: false });

  expect(view.shown).toEqual(["hidden"]);
});

test("leaves the average words off the status chip when showReplyLength is off", () => {
  const { sut, view } = makeSUT();

  sut.present(TERSE, 120, { ...DISPLAY, showReplyLength: false });
  sut.present(undefined, 120, { ...DISPLAY, showReplyLength: false });

  expect(view.shown).toEqual([{ labels: ["personality: terse", "p: terse", "p: t"], color: "accent" }, "hidden"]);
});

function makeSUT() {
  const view = new StatusViewSpy();
  const sut = new StatusPresenter(view);
  trackForMemoryLeaks(sut, "StatusPresenter");
  return { sut, view };
}

import { expect, test } from "bun:test";
import { OnPresenter } from "../../../src/modules/presentation/on-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("tells that the personality applies again from the next message", () => {
  const { sut, view } = makeSUT();

  sut.on("terse");

  expect(view.messages).toEqual([{ info: "omp-personality: terse applies again from your next message." }]);
});

test("tells that nothing changes when no personality was on before off", () => {
  const { sut, view } = makeSUT();

  sut.nothingToTurnOn();

  expect(view.messages).toEqual([{ info: "omp-personality: no personality was on before, so nothing changes." }]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new OnPresenter(view);
  trackForMemoryLeaks(sut, "OnPresenter");
  return { sut, view };
}

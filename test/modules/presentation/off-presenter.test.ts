import { expect, test } from "bun:test";
import { OffPresenter } from "../../../src/modules/presentation/off-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("tells that omp's own personality applies from the next message", () => {
  const { sut, view } = makeSUT();

  sut.off();

  expect(view.messages).toEqual([
    { info: "omp-personality: off. omp's own personality applies from your next message." },
  ]);
});

test("tells that the project's saved personality is cleared", () => {
  const { sut, view } = makeSUT();

  sut.cleared("project");

  expect(view.messages).toEqual([{ info: "omp-personality: this project's saved personality is cleared." }]);
});

test("tells that the user's saved personality is cleared", () => {
  const { sut, view } = makeSUT();

  sut.cleared("user");

  expect(view.messages).toEqual([{ info: "omp-personality: your saved personality is cleared." }]);
});

test("tells that nothing changes when the scope has no saved personality", () => {
  const { sut, view } = makeSUT();

  sut.nothingSaved("project");

  expect(view.messages).toEqual([
    { info: "omp-personality: this project's saved personality is not set, so nothing changes." },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new OffPresenter(view);
  trackForMemoryLeaks(sut, "OffPresenter");
  return { sut, view };
}

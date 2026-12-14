import { expect, test } from "bun:test";
import { ChoosePresenter } from "../../../src/modules/presentation/choose-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("tells that the personality is now set for the session", () => {
  const { sut, view } = makeSUT();

  sut.chosen("terse");

  expect(view.messages).toEqual([{ info: "omp-personality: terse is now set for this session." }]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new ChoosePresenter(view);
  trackForMemoryLeaks(sut, "ChoosePresenter");
  return { sut, view };
}

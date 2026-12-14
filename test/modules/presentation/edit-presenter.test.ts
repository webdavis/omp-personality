import { expect, test } from "bun:test";
import { EditPresenter } from "../../../src/modules/presentation/edit-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("tells that the editor closed and the changes apply from the next message", () => {
  const { sut, view } = makeSUT();

  sut.closed("terse", "/home/terse.md");

  expect(view.messages).toEqual([
    { info: "omp-personality: closed /home/terse.md. Changes to terse apply from your next message." },
  ]);
});

test("warns that there is no personality of that name to edit, naming the ones there are", () => {
  const { sut, view } = makeSUT();

  sut.unknown("tersse", ["friendly", "terse"]);

  expect(view.messages).toEqual([
    { warn: 'omp-personality: there is no personality named "tersse" to edit. Choose one of: friendly, terse.' },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new EditPresenter(view);
  trackForMemoryLeaks(sut, "EditPresenter");
  return { sut, view };
}

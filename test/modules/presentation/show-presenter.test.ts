import { expect, test } from "bun:test";
import { ShowPresenter } from "../../../src/modules/presentation/show-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("shows the name, the file and the full text of the personality in use", () => {
  const { sut, view } = makeSUT();

  sut.inUse({ name: "terse", path: "/user/terse.md", instructions: "Short replies.\n\n# Tone\n- Plain." });

  expect(view.messages).toEqual([
    { info: "omp-personality: terse is in use, from /user/terse.md:\n\nShort replies.\n\n# Tone\n- Plain." },
  ]);
});

test("shows the name and the full text of the personality in use when its file is not known", () => {
  const { sut, view } = makeSUT();

  sut.inUse({ name: "terse", path: undefined, instructions: "Short replies." });

  expect(view.messages).toEqual([{ info: "omp-personality: terse is in use:\n\nShort replies." }]);
});

test("shows that omp's own personality is in use when none is selected", () => {
  const { sut, view } = makeSUT();

  sut.ompsOwn();

  expect(view.messages).toEqual([{ info: "omp-personality: omp's own personality is in use." }]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new ShowPresenter(view);
  trackForMemoryLeaks(sut, "ShowPresenter");
  return { sut, view };
}

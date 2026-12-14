import { expect, test } from "bun:test";
import { CreatePresenter } from "../../../src/modules/presentation/create-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("asks whether to create a personality of a name there is none of", () => {
  const { sut } = makeSUT();

  const question = sut.question("pirate");

  expect(question).toEqual({
    title: "omp-personality: create pirate?",
    message: "There is no personality named pirate. Create it and open it in your editor?",
  });
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new CreatePresenter(view);
  trackForMemoryLeaks(sut, "CreatePresenter");
  return { sut, view };
}

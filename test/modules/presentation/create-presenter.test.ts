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

test("gives a template with a reminder, a description and headings, each with its guidance in a comment", () => {
  const { sut } = makeSUT();

  const template = sut.template();

  expect(template).toBe(
    [
      "---",
      "reminder: One line the model reads beside each of your messages.",
      "description: What this personality is for, shown in the picker.",
      "---",
      "## Voice",
      "<!-- How replies sound: plain, warm, dry, formal. -->",
      "",
      "## Length",
      "<!-- How long replies are, and when to go longer. -->",
      "",
      "## Habits",
      "<!-- What to always do, and what never to do. -->",
      "",
    ].join("\n"),
  );
});

test("tells that a personality left empty or as the template is not created, so nothing changes", () => {
  const { sut, view } = makeSUT();

  sut.notCreated("pirate");

  expect(view.messages).toEqual([{ info: "omp-personality: pirate is not created, so nothing changes." }]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new CreatePresenter(view);
  trackForMemoryLeaks(sut, "CreatePresenter");
  return { sut, view };
}

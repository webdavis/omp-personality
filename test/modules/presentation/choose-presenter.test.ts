import { expect, test } from "bun:test";
import { ChoosePresenter } from "../../../src/modules/presentation/choose-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("tells that the personality is now set for the session", () => {
  const { sut, view } = makeSUT();

  sut.chosen("terse");

  expect(view.messages).toEqual([{ info: "omp-personality: terse is now set for this session." }]);
});

test("warns that no personality has the name, with the names to choose from", () => {
  const { sut, view } = makeSUT();

  sut.unknown("gone", ["friendly", "terse"]);

  expect(view.messages).toEqual([
    { warn: 'omp-personality: there is no personality named "gone". Choose one of: friendly, terse.' },
  ]);
});

test("tells that the personality is now the project's", () => {
  const { sut, view } = makeSUT();

  sut.chosen("terse", "project");

  expect(view.messages).toEqual([{ info: "omp-personality: terse is now this project's personality." }]);
});

test("tells that the personality is now the user's in every project", () => {
  const { sut, view } = makeSUT();

  sut.chosen("terse", "user");

  expect(view.messages).toEqual([{ info: "omp-personality: terse is now your personality in every project." }]);
});

test("warns that a subcommand word cannot name a personality", () => {
  const { sut, view } = makeSUT();

  sut.reserved("eval");

  expect(view.messages).toEqual([
    { warn: "omp-personality: eval is a /personality subcommand, so it cannot name a personality." },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new ChoosePresenter(view);
  trackForMemoryLeaks(sut, "ChoosePresenter");
  return { sut, view };
}

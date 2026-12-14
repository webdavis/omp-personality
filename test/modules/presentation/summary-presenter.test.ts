import { expect, test } from "bun:test";
import { SummaryPresenter } from "../../../src/modules/presentation/summary-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

const USAGE = [
  { word: "", flags: [] },
  { word: "show", flags: [] },
];

test("sums up the personality in use, every personality's name and the usage", () => {
  const { sut, view } = makeSUT();

  sut.summarize({ inUse: "terse", names: ["friendly", "terse"], usage: USAGE });

  expect(view.messages).toEqual([
    {
      info: "omp-personality: terse is in use. Personalities: friendly, terse. Usage: /personality, /personality show.",
    },
  ]);
});

test("sums up omp's own personality as the one in use when none is selected", () => {
  const { sut, view } = makeSUT();

  sut.summarize({ inUse: undefined, names: ["terse"], usage: USAGE });

  expect(view.messages).toEqual([
    {
      info: "omp-personality: omp's own personality is in use. Personalities: terse. Usage: /personality, /personality show.",
    },
  ]);
});

test("shows a subcommand that takes a name with <name> in the usage", () => {
  const { sut, view } = makeSUT();

  sut.summarize({ inUse: "terse", names: ["terse"], usage: [{ word: "edit", flags: [], takesName: true }] });

  expect(view.messages).toEqual([
    { info: "omp-personality: terse is in use. Personalities: terse. Usage: /personality edit <name>." },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new SummaryPresenter(view);
  trackForMemoryLeaks(sut, "SummaryPresenter");
  return { sut, view };
}

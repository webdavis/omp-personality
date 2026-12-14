import { expect, test } from "bun:test";
import { CommandProblemPresenter } from "../../../src/modules/presentation/command-problem-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

const USAGE = [
  { word: "", flags: [] },
  { word: "show", flags: [] },
];

test("warns that there is no such subcommand, with the usage", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "unknown subcommand", word: "nonsense", usage: USAGE });

  expect(view.messages).toEqual([
    { warn: "omp-personality: there is no /personality nonsense. Usage: /personality, /personality show." },
  ]);
});

test("warns that a subcommand takes no scope flag, with the usage", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "scope not taken", word: "show", flag: "--project", usage: USAGE });

  expect(view.messages).toEqual([
    { warn: "omp-personality: /personality show takes no --project. Usage: /personality, /personality show." },
  ]);
});

test("lists the scope flags a subcommand takes in the usage", () => {
  const { sut, view } = makeSUT();

  sut.report({
    kind: "unknown subcommand",
    word: "nonsense",
    usage: [{ word: "save", flags: ["--project", "--user"] }],
  });

  expect(view.messages).toEqual([
    { warn: "omp-personality: there is no /personality nonsense. Usage: /personality save [--project | --user]." },
  ]);
});

test("warns that only one scope flag can be used, with the usage", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "both scopes", flags: ["--project", "--user"], usage: USAGE });

  expect(view.messages).toEqual([
    {
      warn: "omp-personality: use one of --project or --user, not both. Usage: /personality, /personality show.",
    },
  ]);
});

test("names the choice of a personality by its name in the usage", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "unknown subcommand", word: "nonsense", usage: [{ word: undefined, flags: [] }] });

  expect(view.messages).toEqual([
    { warn: "omp-personality: there is no /personality nonsense. Usage: /personality <name>." },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new CommandProblemPresenter(view);
  trackForMemoryLeaks(sut, "CommandProblemPresenter");
  return { sut, view };
}

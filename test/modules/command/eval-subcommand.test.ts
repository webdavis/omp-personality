import { expect, test } from "bun:test";
import { EvalSubcommand } from "../../../src/command/eval-subcommand.ts";
import { CommandHints } from "../../../src/presentation/command-hints.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { EvalOutputSpy } from "../helpers/eval-output-spy.ts";
import { EvaluatorStub } from "../helpers/evaluator-stub.ts";
import { PersonalityListingStub } from "../helpers/personality-listing-stub.ts";

const TERSE = { name: "terse", description: "Pragmatic", place: "shipped" as const, path: "/package/terse.md" };
const OUTCOME = { problem: "no model" } as const;

test("evaluates the named personality over 5 test prompts, telling progress and the outcome through the output", async () => {
  const { sut, evaluator, output } = makeSUT();

  await sut.run({ words: ["terse"], scope: undefined, usage: [] });

  expect(evaluator.runs).toEqual([["terse", 5, output]]);
  expect(output.messages).toEqual([{ report: OUTCOME }]);
});

test("evaluates over as many test prompts as --limit gives", async () => {
  const { sut, evaluator } = makeSUT();

  await sut.run({ words: ["terse", "--limit", "8"], scope: undefined, usage: [] });

  expect(evaluator.runs.map(([, limit]) => limit)).toEqual([8]);
});

test.each([
  [["terse", "--limit", "0"]],
  [["terse", "--limit", "9"]],
  [["terse", "--limit", "2.5"]],
  [["terse", "--limit", "two"]],
  [["terse", "--limit"]],
  [["terse", "--fast", "3"]],
  [["terse", "3"]],
])("runs nothing, warning about --limit, for %p", async (words) => {
  const { sut, evaluator, output } = makeSUT();

  await sut.run({ words, scope: undefined, usage: [] });

  expect([evaluator.runs, output.messages]).toEqual([[], [{ badLimit: 8 }]]);
});

test("runs nothing, warning with the names there are, for a name with no personality", async () => {
  const { sut, evaluator, output } = makeSUT();

  await sut.run({ words: ["tersse"], scope: undefined, usage: [] });

  expect([evaluator.runs, output.messages]).toEqual([[], [{ unknown: "tersse", names: ["terse"] }]]);
});

test("completes the names of the personalities, with their description and place", () => {
  const { sut } = makeSUT();

  expect(sut.completions()).toEqual([{ label: "terse", hint: "Pragmatic (shipped)" }]);
});

function makeSUT() {
  const evaluator = new EvaluatorStub(8, OUTCOME);
  const output = new EvalOutputSpy();
  const sut = new EvalSubcommand(new PersonalityListingStub([TERSE]), evaluator, output, new CommandHints());
  trackForMemoryLeaks(sut, "EvalSubcommand");
  return { sut, evaluator, output };
}

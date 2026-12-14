import { expect, test } from "bun:test";
import type { Fallback } from "../../../src/modules/command/fallback.ts";
import type { ListedPersonality } from "../../../src/modules/command/listed-personality.ts";
import { UsageFallback } from "../../../src/modules/command/usage-fallback.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { CommandProblemOutputSpy } from "../helpers/command-problem-output-spy.ts";
import { PersonalityListingStub } from "../helpers/personality-listing-stub.ts";

const LISTED: ListedPersonality[] = [
  { name: "friendly", description: undefined, place: "shipped", path: "/shipped/friendly.md" },
  { name: "terse", description: "Pragmatic", place: "user", path: "/user/terse.md" },
];
const USAGE = [
  { word: "", flags: [] },
  { word: "show", flags: [] },
];

test("reports that there is no subcommand of the first word, with the usage", async () => {
  const { sut, problems } = makeSUT();

  await sut.run({ words: ["nonsense", "words"], scope: undefined, usage: USAGE });

  expect(problems.problems).toEqual([{ kind: "unknown subcommand", word: "nonsense", usage: USAGE }]);
});

test("offers every personality's name, with its description as the hint", () => {
  const { sut } = makeSUT();

  const completions = sut.completions?.();

  expect(completions).toEqual([
    { label: "friendly", hint: "" },
    { label: "terse", hint: "Pragmatic" },
  ]);
});

function makeSUT() {
  const problems = new CommandProblemOutputSpy();
  const sut: Fallback = new UsageFallback(new PersonalityListingStub(LISTED), problems);
  trackForMemoryLeaks(sut, "UsageFallback");
  return { sut, problems };
}

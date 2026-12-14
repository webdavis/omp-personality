import { expect, test } from "bun:test";
import type { ListedPersonality } from "../../../src/modules/command/listed-personality.ts";
import type { Subcommand } from "../../../src/modules/command/subcommand.ts";
import { SummarySubcommand } from "../../../src/modules/command/summary-subcommand.ts";
import type { Personality } from "../../../src/modules/personality/personality.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalityListingStub } from "../helpers/personality-listing-stub.ts";
import { PersonalitySelectorStub } from "../helpers/personality-selector-stub.ts";
import { SummaryOutputSpy } from "../helpers/summary-output-spy.ts";

const TERSE: Personality = { name: "terse", instructions: "Short replies." };
const LISTED: ListedPersonality[] = [
  { name: "friendly", description: undefined, place: "shipped", path: "/shipped/friendly.md" },
  { name: "terse", description: "Pragmatic", place: "user", path: "/user/terse.md" },
];
const USAGE = [
  { word: "", flags: [] },
  { word: "show", flags: [] },
];

test("sums up the personality in use, every personality's name and the usage", async () => {
  const { sut, output } = makeSUT(TERSE);

  await sut.run({ words: [], scope: undefined, usage: USAGE });

  expect(output.summaries).toEqual([{ inUse: "terse", names: ["friendly", "terse"], usage: USAGE }]);
});

function makeSUT(selected: Personality | undefined) {
  const output = new SummaryOutputSpy();
  const sut: Subcommand = new SummarySubcommand(
    new PersonalitySelectorStub(selected),
    new PersonalityListingStub(LISTED),
    output,
  );
  trackForMemoryLeaks(sut, "SummarySubcommand");
  return { sut, output };
}

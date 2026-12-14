import { expect, test } from "bun:test";
import { ChooseSubcommand } from "../../../src/command/choose-subcommand.ts";
import type { Fallback } from "../../../src/command/fallback.ts";
import type { ListedPersonality } from "../../../src/command/listed-personality.ts";
import { CommandHints } from "../../../src/presentation/command-hints.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { ChooseOutputSpy } from "../helpers/choose-output-spy.ts";
import { PersonalityChooserSpy } from "../helpers/personality-chooser-spy.ts";
import { PersonalityCreatorSpy } from "../helpers/personality-creator-spy.ts";
import { PersonalityListingStub } from "../helpers/personality-listing-stub.ts";

const LISTED: ListedPersonality[] = [
  { name: "friendly", description: undefined, place: "shipped", path: "/shipped/friendly.md" },
  { name: "terse", description: "Pragmatic", place: "user", path: "/user/terse.md" },
];

test("sets the named personality for the session and tells so", async () => {
  const { sut, chooser, output } = makeSUT();

  await sut.run({ words: ["terse"], scope: undefined, usage: [] });

  expect([chooser.names, output.messages]).toEqual([["terse"], [{ chosen: "terse" }]]);
});

test("sets nothing for a name no personality has, and warns with the names to choose from", async () => {
  const { sut, chooser, output } = makeSUT();

  await sut.run({ words: ["gone"], scope: undefined, usage: [] });

  expect([chooser.names, output.messages]).toEqual([[], [{ unknown: "gone", names: ["friendly", "terse"] }]]);
});

test("offers every personality's name, hinted with its description and where it lives", () => {
  const { sut } = makeSUT();

  const completions = sut.completions?.();

  expect(completions).toEqual([
    { label: "friendly", hint: "(shipped)" },
    { label: "terse", hint: "Pragmatic (your folder)" },
  ]);
});

test("warns once for a name no listed personality has, without choosing it", async () => {
  const { sut, chooser, output } = makeSUT();

  await sut.run({ words: ["Bad"], scope: undefined, usage: [] });

  expect([chooser.names, output.messages]).toEqual([[], [{ unknown: "Bad", names: ["friendly", "terse"] }]]);
});

test("saves the named personality for the scope it is given, and tells so", async () => {
  const { sut, chooser, output } = makeSUT();

  await sut.run({ words: ["terse"], scope: "project", usage: [] });

  expect([chooser.scopes, output.messages]).toEqual([["project"], [{ chosen: "terse", scope: "project" }]]);
});

test("tells nothing more when a listed personality cannot be chosen", async () => {
  const output = new ChooseOutputSpy();
  const sut = new ChooseSubcommand(
    new PersonalityChooserSpy(false),
    new PersonalityListingStub(LISTED),
    output,
    new PersonalityCreatorSpy(),
    new CommandHints(),
  );

  await sut.run({ words: ["terse"], scope: "user", usage: [] });

  expect(output.messages).toEqual([]);
});

test("offers to create a personality of a new name, warning nothing when it is asked", async () => {
  const { sut, creator, output } = makeSUT();
  creator.asks = true;

  await sut.run({ words: ["pirate"], scope: "project", usage: [] });

  expect([creator.created, output.messages]).toEqual([[["pirate", "project"]], []]);
});

test("refuses a subcommand word as a new name, offering nothing", async () => {
  const { sut, creator, output } = makeSUT();
  creator.asks = true;

  await sut.run({ words: ["eval"], scope: undefined, usage: [] });

  expect([creator.created, output.messages]).toEqual([[], [{ reserved: "eval" }]]);
});

function makeSUT() {
  const chooser = new PersonalityChooserSpy();
  const output = new ChooseOutputSpy();
  const creator = new PersonalityCreatorSpy();
  const sut: Fallback = new ChooseSubcommand(
    chooser,
    new PersonalityListingStub(LISTED),
    output,
    creator,
    new CommandHints(),
  );
  trackForMemoryLeaks(sut, "ChooseSubcommand");
  return { sut, chooser, output, creator };
}

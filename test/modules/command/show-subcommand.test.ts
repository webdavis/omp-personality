import { expect, test } from "bun:test";
import type { Subcommand } from "../../../src/command/subcommand.ts";
import { ShowSubcommand } from "../../../src/command/show-subcommand.ts";
import type { Personality } from "../../../src/personality/personality.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalitySelectorStub } from "../helpers/personality-selector-stub.ts";
import { ShowOutputSpy } from "../helpers/show-output-spy.ts";

const TERSE: Personality = {
  name: "terse",
  path: "/shipped/terse.md",
  instructions: "Short replies.",
  reminder: "Keep it short.",
};
const INPUT = { words: [], scope: undefined, usage: [] };

test("shows the name, the file it came from, the reminder and the instructions of the personality in use", async () => {
  const { sut, output } = makeSUT(TERSE);

  await sut.run(INPUT);

  expect(output.shown).toEqual([
    { name: "terse", path: "/shipped/terse.md", reminder: "Keep it short.", instructions: "Short replies." },
  ]);
});

test("shows that omp's own personality is in use when none is selected", async () => {
  const { sut, output } = makeSUT(undefined);

  await sut.run(INPUT);

  expect(output.shown).toEqual(["omp's own"]);
});

function makeSUT(selected: Personality | undefined) {
  const output = new ShowOutputSpy();
  const sut: Subcommand = new ShowSubcommand(new PersonalitySelectorStub(selected), output);
  trackForMemoryLeaks(sut, "ShowSubcommand");
  return { sut, output };
}

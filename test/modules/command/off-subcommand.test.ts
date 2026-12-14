import { expect, test } from "bun:test";
import { OffSubcommand } from "../../../src/modules/command/off-subcommand.ts";
import type { Subcommand } from "../../../src/modules/command/subcommand.ts";
import type { Change } from "../../../src/modules/personality/change.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OffOutputSpy } from "../helpers/off-output-spy.ts";
import { PersonalityOffSpy } from "../helpers/personality-off-spy.ts";

test("turns the session off and tells so", async () => {
  const { sut, personality, output } = makeSUT();

  await sut.run({ words: [], scope: undefined, usage: [] });

  expect([personality.scopes, output.messages]).toEqual([[undefined], ["off"]]);
});

test("clears the scope's saved personality and tells so", async () => {
  const { sut, personality, output } = makeSUT();

  await sut.run({ words: [], scope: "project", usage: [] });

  expect([personality.scopes, output.messages]).toEqual([["project"], ["cleared project"]]);
});

test("tells that nothing changes when the scope has no saved personality", async () => {
  const { sut, output } = makeSUT("unchanged");

  await sut.run({ words: [], scope: "user", usage: [] });

  expect(output.messages).toEqual(["nothing saved user"]);
});

test("tells nothing more when the scope's saved personality cannot be cleared", async () => {
  const { sut, output } = makeSUT("failed");

  await sut.run({ words: [], scope: "user", usage: [] });

  expect(output.messages).toEqual([]);
});

function makeSUT(change: Change = "changed") {
  const personality = new PersonalityOffSpy(change);
  const output = new OffOutputSpy();
  const sut: Subcommand = new OffSubcommand(personality, output);
  trackForMemoryLeaks(sut, "OffSubcommand");
  return { sut, personality, output };
}

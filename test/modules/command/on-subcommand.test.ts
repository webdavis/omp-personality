import { expect, test } from "bun:test";
import { OnSubcommand } from "../../../src/modules/command/on-subcommand.ts";
import type { Subcommand } from "../../../src/modules/command/subcommand.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { CommandProblemOutputSpy } from "../helpers/command-problem-output-spy.ts";
import { OnOutputSpy } from "../helpers/on-output-spy.ts";
import { PersonalityOnStub } from "../helpers/personality-on-stub.ts";

const USAGE = [{ word: "on", flags: [] }];

test("turns the session's personality back on and tells which", async () => {
  const { sut, output } = makeSUT("terse");

  await sut.run({ words: [], scope: undefined, usage: [] });

  expect(output.messages).toEqual(["on terse"]);
});

test("tells that nothing changes when there is nothing to turn on", async () => {
  const { sut, output } = makeSUT(undefined);

  await sut.run({ words: [], scope: undefined, usage: [] });

  expect(output.messages).toEqual(["nothing to turn on"]);
});

test("tells nothing more when the personality in use before off cannot be turned back on", async () => {
  const { sut, output } = makeSUT(false);

  await sut.run({ words: [], scope: undefined, usage: [] });

  expect(output.messages).toEqual([]);
});

test("turns nothing on, warning with the usage, for words after on", async () => {
  const { sut, personality, output, problems } = makeSUT("terse");

  await sut.run({ words: ["terse"], scope: undefined, usage: USAGE });

  expect([personality.calls, output.messages, problems.problems]).toEqual([
    0,
    [],
    [{ kind: "words not taken", word: "on", words: ["terse"], usage: USAGE }],
  ]);
});

function makeSUT(resumed: string | undefined | false) {
  const personality = new PersonalityOnStub(resumed);
  const output = new OnOutputSpy();
  const problems = new CommandProblemOutputSpy();
  const sut: Subcommand = new OnSubcommand(personality, output, problems);
  trackForMemoryLeaks(sut, "OnSubcommand");
  return { sut, personality, output, problems };
}

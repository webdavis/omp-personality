import { expect, test } from "bun:test";
import { OnSubcommand } from "../../../src/modules/command/on-subcommand.ts";
import type { Subcommand } from "../../../src/modules/command/subcommand.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OnOutputSpy } from "../helpers/on-output-spy.ts";
import { PersonalityOnStub } from "../helpers/personality-on-stub.ts";

test("turns the session's personality back on and tells which", async () => {
  const { sut, output } = makeSUT("terse");

  await sut.run({ words: [], scope: undefined, usage: [] });

  expect(output.messages).toEqual(["on terse"]);
});

function makeSUT(resumed: string | undefined) {
  const output = new OnOutputSpy();
  const sut: Subcommand = new OnSubcommand(new PersonalityOnStub(resumed), output);
  trackForMemoryLeaks(sut, "OnSubcommand");
  return { sut, output };
}

import { expect, test } from "bun:test";
import { CommandLine } from "../../../src/modules/command/command-line.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("splits the line into its words", () => {
  const { sut } = makeSUT();

  const line = sut.read("  show   terse ");

  expect(line).toEqual({ words: ["show", "terse"], flag: undefined });
});

function makeSUT() {
  const sut = new CommandLine();
  trackForMemoryLeaks(sut, "CommandLine");
  return { sut };
}

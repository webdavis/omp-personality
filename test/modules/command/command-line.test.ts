import { expect, test } from "bun:test";
import { CommandLine } from "../../../src/modules/command/command-line.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("splits the line into its words", () => {
  const { sut } = makeSUT();

  const line = sut.read("  show   terse ");

  expect(line).toEqual({ words: ["show", "terse"], flag: undefined });
});

test("reads a scope flag apart from the words", () => {
  const { sut } = makeSUT();

  const line = sut.read("terse --project");

  expect(line).toMatchObject({ words: ["terse"], flag: { flag: "--project", scope: "project" } });
});

test("reads the user scope flag", () => {
  const { sut } = makeSUT();

  const line = sut.read("--user terse");

  expect(line).toMatchObject({ words: ["terse"], flag: { flag: "--user", scope: "user" } });
});

function makeSUT() {
  const sut = new CommandLine();
  trackForMemoryLeaks(sut, "CommandLine");
  return { sut };
}

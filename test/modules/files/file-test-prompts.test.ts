import { beforeEach, expect, test } from "bun:test";
import { FileTestPrompts } from "../../../src/files/file-test-prompts.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const FILE = "/package/evals/prompts.json";
let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
});

test("lists the shipped test prompts from their file", () => {
  const { sut } = makeSUT();
  files.texts.set(FILE, '["What is a closure?", "How do I rename a branch?"]');

  expect(sut.list()).toEqual(["What is a closure?", "How do I rename a branch?"]);
});

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FileTestPrompts(FILE, files, problems);
  trackForMemoryLeaks(sut, "FileTestPrompts");
  return { sut, problems };
}

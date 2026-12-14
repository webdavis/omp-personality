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

test.each(['["What is a closure?", 5]', "not json"])(
  "reports a test prompts file that is not a list of text: %p",
  (text) => {
    const { sut, problems } = makeSUT();
    files.texts.set(FILE, text);

    const prompts = sut.list();

    expect(prompts).toEqual([]);
    expect(problems.problems).toEqual([{ kind: "malformed file", path: FILE, reason: expect.any(String) }]);
  },
);

test("reports a test prompts file it cannot read", () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set(FILE, "EACCES");

  expect([sut.list(), problems.problems]).toEqual([[], [{ kind: "unreadable file", path: FILE, reason: "EACCES" }]]);
});

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FileTestPrompts(FILE, files, problems);
  trackForMemoryLeaks(sut, "FileTestPrompts");
  return { sut, problems };
}

import { beforeEach, expect, test } from "bun:test";
import { FileEditablePersonalities } from "../../../src/modules/files/file-editable-personalities.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const user = "/home/personalities";
let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
});

test("gives a personality in the user's or the project's folder as it is", async () => {
  const { sut } = makeSUT();

  const path = await sut.editablePath({ name: "terse", description: undefined, place: "user", path: "/home/terse.md" });

  expect([path, [...files.texts.keys()]]).toEqual(["/home/terse.md", []]);
});

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FileEditablePersonalities(
    () => "/repo",
    new PersonalityFoldersStub(user),
    files,
    files,
    new FrontmatterParserStub(),
    problems,
  );
  trackForMemoryLeaks(sut, "FileEditablePersonalities");
  return { sut, problems };
}

import { beforeEach, expect, test } from "bun:test";
import { FileEditablePersonalities } from "../../../src/modules/files/file-editable-personalities.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { HalfWritingMemoryFiles } from "../helpers/half-writing-memory-files.ts";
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

test("copies a shipped personality to the user's folder and gives the copy", async () => {
  const { sut } = makeSUT();
  files.texts.set("/package/terse.md", "Short replies.\n");

  const path = await sut.editablePath({
    name: "terse",
    description: undefined,
    place: "shipped",
    path: "/package/terse.md",
  });

  expect([path, files.texts.get("/home/personalities/terse.md")]).toEqual([
    "/home/personalities/terse.md",
    "Short replies.\n",
  ]);
});

test("reports a shipped personality it cannot copy to the user's folder, giving no file to edit", async () => {
  files = new HalfWritingMemoryFiles();
  const { sut, problems } = makeSUT();
  files.texts.set("/package/terse.md", "Short replies.\n");

  const path = await sut.editablePath({
    name: "terse",
    description: undefined,
    place: "shipped",
    path: "/package/terse.md",
  });

  expect([path, problems.problems]).toEqual([
    undefined,
    [{ kind: "uncopied personality", path: "/package/terse.md", reason: "ENOSPC" }],
  ]);
});

test("leaves no half copy in the user's folder when the copy fails", async () => {
  files = new HalfWritingMemoryFiles();
  const { sut } = makeSUT();
  files.texts.set("/package/terse.md", "Short replies.\n");

  await sut.editablePath({ name: "terse", description: undefined, place: "shipped", path: "/package/terse.md" });

  expect(files.texts.has("/home/personalities/terse.md")).toBe(false);
});

test("reports a personality whose frontmatter is malformed, failing the check", () => {
  const { sut, problems } = makeSUT();
  files.texts.set("/home/personalities/terse.md", "---\na misplaced line\n---\nShort replies.\n");

  const wellFormed = sut.check("/home/personalities/terse.md");

  expect([wellFormed, problems.problems]).toEqual([
    false,
    [{ kind: "malformed file", path: "/home/personalities/terse.md", reason: "unexpected line: a misplaced line" }],
  ]);
});

test.each([
  ["---\nreminder: Keep it short.\\nAnd plain.\n---\nShort replies.\n", "reminder must be one line of text"],
  ['---\ndescription: ["Pragmatic"]\n---\nShort replies.\n', "description must be text"],
  ["---\nmodels: anthropic/*\n---\nShort replies.\n", "models must be a list of model ids"],
])("reports a personality with a field of the wrong kind: %p", (text, reason) => {
  const { sut, problems } = makeSUT();
  files.texts.set("/home/personalities/terse.md", text);

  const wellFormed = sut.check("/home/personalities/terse.md");

  expect([wellFormed, problems.problems]).toEqual([
    false,
    [{ kind: "malformed file", path: "/home/personalities/terse.md", reason }],
  ]);
});

test("reports an edited personality it cannot read, failing the check", () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set("/home/personalities/terse.md", "EACCES");

  const wellFormed = sut.check("/home/personalities/terse.md");

  expect([wellFormed, problems.problems]).toEqual([
    false,
    [{ kind: "unreadable file", path: "/home/personalities/terse.md", reason: "EACCES" }],
  ]);
});

test("reports an edited personality that is not a regular file inside its folder as malformed, failing the check", () => {
  const { sut, problems } = makeSUT();
  files.rejected.add("/home/personalities/terse.md");

  const wellFormed = sut.check("/home/personalities/terse.md");

  expect([wellFormed, problems.problems]).toEqual([
    false,
    [{ kind: "malformed file", path: "/home/personalities/terse.md", reason: expect.any(String) }],
  ]);
});

test("writes a new personality to the user's folder", async () => {
  const { sut } = makeSUT();

  const path = await sut.create("pirate", undefined, "Arr.\n");

  expect([path, files.texts.get("/home/personalities/pirate.md")]).toEqual(["/home/personalities/pirate.md", "Arr.\n"]);
});

test("writes a new personality for the project to the project's folder", async () => {
  const { sut } = makeSUT();

  const path = await sut.create("pirate", "project", "Arr.\n");

  expect([path, files.texts.get("/repo/.omp/personalities/pirate.md")]).toEqual([
    "/repo/.omp/personalities/pirate.md",
    "Arr.\n",
  ]);
});

test("reports a new personality it cannot write, leaving no half file", async () => {
  files = new HalfWritingMemoryFiles();
  const { sut, problems } = makeSUT();

  const path = await sut.create("pirate", undefined, "Arr.\n");

  expect([path, files.texts.has("/home/personalities/pirate.md"), problems.problems]).toEqual([
    undefined,
    false,
    [{ kind: "unwritable file", path: "/home/personalities/pirate.md", reason: "ENOSPC" }],
  ]);
});

test.each([
  ["Arr.\n", true],
  [" \n\n", true],
  ["Arr, matey.\n", false],
])("tells whether a new personality is left as the template or empty: %p", (text, untouched) => {
  const { sut } = makeSUT();
  files.texts.set("/home/personalities/pirate.md", text);

  expect(sut.untouched("/home/personalities/pirate.md", "Arr.\n")).toBe(untouched);
});

test("removes a personality that is not created", async () => {
  const { sut } = makeSUT();
  files.texts.set("/home/personalities/pirate.md", "Arr.\n");

  await sut.remove("/home/personalities/pirate.md");

  expect(files.texts.has("/home/personalities/pirate.md")).toBe(false);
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

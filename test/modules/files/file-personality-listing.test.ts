import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { FilePersonalityListing } from "../../../src/modules/files/file-personality-listing.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const scratch = "/scratch";
let files = new MemoryFiles();
const user = join(scratch, "user");
const project = join(scratch, "repo");
const projectFolder = join(project, ".omp", "personalities");
const shipped = join(scratch, "shipped");

beforeEach(() => {
  files = new MemoryFiles();
});

test("lists the user's personality with its name, description, place and file", () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\n---\nShort replies.\n");

  const listed = sut.list();

  expect(listed).toEqual([{ name: "terse", description: "Pragmatic", place: "user", path: join(user, "terse.md") }]);
});

test("lists the project's personality in place of the user's of the same name", () => {
  const { sut } = makeSUT();
  aFile(projectFolder, "terse.md", "The project's terse.");
  aFile(user, "terse.md", "The user's terse.");

  const listed = sut.list();

  expect(listed).toEqual([
    { name: "terse", description: undefined, place: "project", path: join(projectFolder, "terse.md") },
  ]);
});

test("lists the personalities of every folder in the order of their names", () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "The user's terse.");
  aFile(shipped, "friendly.md", "The shipped friendly.");

  const listed = sut.list();

  expect(listed.map(({ name, place }) => [name, place])).toEqual([
    ["friendly", "shipped"],
    ["terse", "user"],
  ]);
});

test("lists only the Markdown files of a folder", () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "The user's terse.");
  aFile(user, "selected", "terse\n");
  aFile(user, "notes.txt", "Not a personality.");

  const listed = sut.list();

  expect(listed.map(({ name }) => name)).toEqual(["terse"]);
});

test("skips a file whose name breaks the name rule, reporting it", () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", "The user's terse.");
  aFile(user, "My Notes.md", "Not a personality.");

  const listed = sut.list();

  expect(listed.map(({ name }) => name)).toEqual(["terse"]);
  expect(problems.problems).toEqual([{ kind: "invalid name", name: "My Notes" }]);
});

test("skips a malformed personality file, reporting it", () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", "---\na misplaced line\n---\nThe user's terse.");

  const listed = sut.list();

  expect(listed).toEqual([]);
  expect(problems.problems).toEqual([
    { kind: "malformed file", path: join(user, "terse.md"), reason: "unexpected line: a misplaced line" },
  ]);
});

test("skips a personality file it cannot read, reporting it", () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set(join(user, "terse.md"), "EISDIR");

  const listed = sut.list();

  expect(listed).toEqual([]);
  expect(problems.problems).toEqual([{ kind: "unreadable file", path: join(user, "terse.md"), reason: "EISDIR" }]);
});

test("reports a personality file whose description is not text as malformed", () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", '---\ndescription: ["Pragmatic"]\n---\nThe user\'s terse.');

  const listed = sut.list();

  expect(listed).toEqual([]);
  expect(problems.problems).toEqual([
    { kind: "malformed file", path: join(user, "terse.md"), reason: "description must be text" },
  ]);
});

test("skips a personality file whose reminder runs over more than one line, though its description is text", () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\nreminder: Keep it short.\\nAnd plain.\n---\nShort replies.");

  const listed = sut.list();

  expect([listed, problems.problems]).toEqual([
    [],
    [{ kind: "malformed file", path: join(user, "terse.md"), reason: "reminder must be one line of text" }],
  ]);
});

test("skips a personality file named after a /personality subcommand, reporting why", () => {
  const { sut, problems } = makeSUT();
  aFile(user, "off.md", "Not a personality.");

  const listed = sut.list();

  expect([listed, problems.problems]).toEqual([
    [],
    [{ kind: "malformed file", path: join(user, "off.md"), reason: "off is the name of a /personality subcommand" }],
  ]);
});

function aFile(folder: string, name: string, text: string): void {
  files.texts.set(join(folder, name), text);
}

test("reports a personalities folder it cannot read, and lists the others", () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set(user, "EACCES");
  aFile(shipped, "terse.md", "Short replies.");

  const listed = sut.list();

  expect(listed.map(({ name }) => name)).toEqual(["terse"]);
  expect(problems.problems).toEqual([{ kind: "unreadable folder", path: user, reason: "EACCES" }]);
});

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FilePersonalityListing(
    () => project,
    new PersonalityFoldersStub(user),
    shipped,
    new FrontmatterParserStub(),
    files,
    problems,
  );
  trackForMemoryLeaks(sut, "FilePersonalityListing");
  return { sut, problems };
}

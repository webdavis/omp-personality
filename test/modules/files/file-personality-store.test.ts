import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeFileReads } from "../../../src/modules/files/node-file-reads.ts";
import { FilePersonalityStore } from "../../../src/modules/files/file-personality-store.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));
const user = join(scratch, "user");
const project = join(scratch, "repo");
const shipped = join(scratch, "shipped");

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("retrieves the user's personality file of that name: the body as instructions, the reminder from the frontmatter", async () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "---\nreminder: Keep it short.\n---\nShort replies.\n");

  const personality = await sut.retrieve("terse");

  expect(personality).toEqual({
    name: "terse",
    path: join(user, "terse.md"),
    instructions: "Short replies.",
    reminder: "Keep it short.",
  });
});

test("gives the path of the file it retrieves, past a malformed one of the same name", async () => {
  const { sut } = makeSUT();
  aFile(join(project, ".omp", "personalities"), "terse.md", "---\na misplaced line\n---\nThe project's terse.");
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect(personality?.path).toBe(join(shipped, "terse.md"));
});

test("prefers the project's personality file to the user's", async () => {
  const { sut } = makeSUT();
  aFile(join(project, ".omp", "personalities"), "terse.md", "The project's terse.");
  aFile(user, "terse.md", "The user's terse.");

  const personality = await sut.retrieve("terse");

  expect(personality?.instructions).toBe("The project's terse.");
});

test("falls back to the shipped personality file when neither the project nor the user has one", async () => {
  const { sut } = makeSUT();
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect(personality?.instructions).toBe("The shipped terse.");
});

test("prefers the user's personality file to the shipped one", async () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "The user's terse.");
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect(personality?.instructions).toBe("The user's terse.");
});

test("skips a malformed personality file, reporting it, and looks in the next folder", async () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", "---\na misplaced line\n---\nThe user's terse.");
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect(personality?.instructions).toBe("The shipped terse.");
  expect(problems.problems).toEqual([
    { kind: "malformed file", path: join(user, "terse.md"), reason: "unexpected line: a misplaced line" },
  ]);
});

test("reports a personality file whose reminder is not text as malformed", async () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", '---\nreminder: ["Keep it short."]\n---\nThe user\'s terse.');

  const personality = await sut.retrieve("terse");

  expect(personality).toBeUndefined();
  expect(problems.problems).toEqual([
    { kind: "malformed file", path: join(user, "terse.md"), reason: "reminder must be one line of text" },
  ]);
});

test("reports a personality file whose reminder runs over more than one line as malformed", async () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", "---\nreminder: Keep it short.\\nAnd plain.\n---\nThe user's terse.");

  const personality = await sut.retrieve("terse");

  expect(personality).toBeUndefined();
  expect(problems.problems).toEqual([
    { kind: "malformed file", path: join(user, "terse.md"), reason: "reminder must be one line of text" },
  ]);
});

test("skips a personality file it cannot read, reporting it, and looks in the next folder", async () => {
  const { sut, problems } = makeSUT();
  mkdirSync(join(user, "terse.md"), { recursive: true });
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect(personality?.instructions).toBe("The shipped terse.");
  expect(problems.problems).toEqual([{ kind: "unreadable file", path: join(user, "terse.md"), reason: "EISDIR" }]);
});

test("retrieves nothing for a name that breaks the name rule, reporting it, so no file outside the folders is read", async () => {
  const { sut, problems } = makeSUT();
  aFile(scratch, "outside.md", "Not a personality.");

  const personality = await sut.retrieve("../outside");

  expect(personality).toBeUndefined();
  expect(problems.problems).toEqual([{ kind: "invalid name", name: "../outside" }]);
});

test("retrieves nothing when no folder holds a personality file of that name", async () => {
  const { sut } = makeSUT();

  const personality = await sut.retrieve("terse");

  expect(personality).toBeUndefined();
});

test("reports a valid name no folder holds as missing", async () => {
  const { sut, problems } = makeSUT();

  await sut.retrieve("terse");

  expect(problems.problems).toEqual([{ kind: "missing name", name: "terse" }]);
});

function aFile(folder: string, name: string, text: string): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, name), text);
}

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FilePersonalityStore(
    () => project,
    new PersonalityFoldersStub(user),
    shipped,
    new FrontmatterParserStub(),
    new NodeFileReads(),
    problems,
  );
  trackForMemoryLeaks(sut, "FilePersonalityStore");
  return { sut, problems };
}

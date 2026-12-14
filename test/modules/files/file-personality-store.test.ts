import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { FilePersonalityStore } from "../../../src/modules/files/file-personality-store.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const scratch = "/scratch";
let files = new MemoryFiles();
const user = join(scratch, "user");
const project = join(scratch, "repo");
const shipped = join(scratch, "shipped");

beforeEach(() => {
  files = new MemoryFiles();
});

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
  files.unreadable.set(join(user, "terse.md"), "EISDIR");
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

test("skips a personality file whose description is not text, though its reminder is one line", async () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", '---\ndescription: ["Pragmatic"]\nreminder: Keep it short.\n---\nThe user\'s terse.');
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect([personality?.instructions, problems.problems]).toEqual([
    "The shipped terse.",
    [{ kind: "malformed file", path: join(user, "terse.md"), reason: "description must be text" }],
  ]);
});

test("reports a personality file whose reminder holds a carriage return as malformed", async () => {
  const { sut, problems } = makeSUT();
  aFile(user, "terse.md", "---\nreminder: Keep it short.\rAnd plain.\n---\nThe user's terse.");

  const personality = await sut.retrieve("terse");

  expect([personality, problems.problems]).toEqual([
    undefined,
    [{ kind: "malformed file", path: join(user, "terse.md"), reason: "reminder must be one line of text" }],
  ]);
});

test("reports a file that is not a regular file inside its folder as malformed, and looks in the next folder", async () => {
  const { sut, problems } = makeSUT();
  files.rejected.add(join(user, "terse.md"));
  aFile(shipped, "terse.md", "The shipped terse.");

  const personality = await sut.retrieve("terse");

  expect([personality?.instructions, problems.problems]).toEqual([
    "The shipped terse.",
    [{ kind: "malformed file", path: join(user, "terse.md"), reason: expect.any(String) }],
  ]);
});

test("skips a personality file named after a /personality subcommand, reporting why", async () => {
  const { sut, problems } = makeSUT();
  aFile(user, "show.md", "Not a personality.");

  const personality = await sut.retrieve("show");

  expect([personality, problems.problems]).toEqual([
    undefined,
    [{ kind: "malformed file", path: join(user, "show.md"), reason: "show is the name of a /personality subcommand" }],
  ]);
});

test("leaves HTML comments out of the instructions, so guidance in the file costs no tokens", async () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "<!-- Say who this is for. -->\n## Tone\n<!-- How it sounds. -->\nShort replies.\n");

  const personality = await sut.retrieve("terse");

  expect(personality?.instructions).toBe("## Tone\nShort replies.");
});

function aFile(folder: string, name: string, text: string): void {
  files.texts.set(join(folder, name), text);
}

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FilePersonalityStore(
    () => project,
    new PersonalityFoldersStub(user),
    shipped,
    new FrontmatterParserStub(),
    files,
    problems,
  );
  trackForMemoryLeaks(sut, "FilePersonalityStore");
  return { sut, problems };
}

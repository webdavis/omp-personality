import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeFileReads } from "../../../src/modules/files/node-file-reads.ts";
import { NodeFileWrites } from "../../../src/modules/files/node-file-writes.ts";
import { NodeSelectionFile } from "../../../src/modules/files/node-selection-file.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { HalfWritingFileWrites } from "../helpers/half-writing-file-writes.ts";
import { RefusingFileWrites } from "../helpers/refusing-file-writes.ts";
import { TakenFileWrites } from "../helpers/taken-file-writes.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));
const folder = join(scratch, "personalities");

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("reads the name saved in the folder's selected file", async () => {
  const { sut } = makeSUT();
  aSelectedFile("terse\n");

  const name = await sut.read();

  expect(name).toBe("terse");
});

test("reads nothing when the folder has no selected file", async () => {
  const { sut } = makeSUT();

  const name = await sut.read();

  expect(name).toBeUndefined();
});

test("reads nothing when the selected file is empty", async () => {
  const { sut } = makeSUT();
  aSelectedFile("\n");

  const name = await sut.read();

  expect(name).toBeUndefined();
});

test("reads nothing from a selected file it cannot read, reporting it", async () => {
  const { sut, problems } = makeSUT();
  mkdirSync(join(folder, "selected"), { recursive: true });

  const name = await sut.read();

  expect(name).toBeUndefined();
  expect(problems.problems).toEqual([{ kind: "unreadable file", path: join(folder, "selected"), reason: "EISDIR" }]);
});

test("reads the project's selected file in the current folder at each read", async () => {
  let current = join(scratch, "first");
  const sut = new NodeSelectionFile(
    () => current,
    new PersonalityFoldersStub(folder),
    "project",
    new NodeFileReads(),
    new NodeFileWrites(),
    new ProblemReporterSpy(),
  );
  writeIn(join(current, ".omp", "personalities"), "terse\n");
  writeIn(join(scratch, "second", ".omp", "personalities"), "friendly\n");

  const first = await sut.read();
  current = join(scratch, "second");
  const second = await sut.read();

  expect([first, second]).toEqual(["terse", "friendly"]);
});

test("saves the name in the folder's selected file, making the folder", async () => {
  const { sut } = makeSUT();

  const saved = await sut.write("terse");

  expect([saved, readFileSync(join(folder, "selected"), "utf8")]).toEqual([true, "terse\n"]);
});

test("leaves the saved name whole, reporting it, when writing the new one fails halfway", async () => {
  const problems = new ProblemReporterSpy();
  const sut = new NodeSelectionFile(
    () => scratch,
    new PersonalityFoldersStub(folder),
    "user",
    new NodeFileReads(),
    new HalfWritingFileWrites(),
    problems,
  );
  aSelectedFile("friendly\n");

  const saved = await sut.write("terse");

  expect([saved, readFileSync(join(folder, "selected"), "utf8")]).toEqual([false, "friendly\n"]);
  expect(problems.problems).toEqual([{ kind: "unwritable file", path: join(folder, "selected"), reason: "ENOSPC" }]);
});

test("removes no file it did not create, reporting it, when its temporary file's path is taken", async () => {
  const problems = new ProblemReporterSpy();
  const writes = new TakenFileWrites();
  const sut = new NodeSelectionFile(
    () => scratch,
    new PersonalityFoldersStub(folder),
    "user",
    new NodeFileReads(),
    writes,
    problems,
  );
  aSelectedFile("friendly\n");

  const saved = await sut.write("terse");

  expect([saved, readFileSync(join(folder, "selected"), "utf8"), writes.removed]).toEqual([false, "friendly\n", []]);
  expect(problems.problems).toEqual([{ kind: "unwritable file", path: join(folder, "selected"), reason: "EEXIST" }]);
});

test("removes the folder's selected file", async () => {
  const { sut } = makeSUT();
  aSelectedFile("terse\n");

  const removed = await sut.remove();

  expect([removed, existsSync(join(folder, "selected"))]).toEqual(["changed", false]);
});

test("removes nothing, and says nothing changed, when the folder has no selected file", async () => {
  const { sut, problems } = makeSUT();

  const removed = await sut.remove();

  expect([removed, problems.problems]).toEqual(["unchanged", []]);
});

test("reports a selected file it cannot remove", async () => {
  const problems = new ProblemReporterSpy();
  const sut = new NodeSelectionFile(
    () => scratch,
    new PersonalityFoldersStub(folder),
    "user",
    new NodeFileReads(),
    new RefusingFileWrites(),
    problems,
  );

  const removed = await sut.remove();

  expect([removed, problems.problems]).toEqual([
    "failed",
    [{ kind: "unwritable file", path: join(folder, "selected"), reason: "EACCES" }],
  ]);
});

function writeIn(personalities: string, text: string): void {
  mkdirSync(personalities, { recursive: true });
  writeFileSync(join(personalities, "selected"), text);
}

function aSelectedFile(text: string): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "selected"), text);
}

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new NodeSelectionFile(
    () => scratch,
    new PersonalityFoldersStub(folder),
    "user",
    new NodeFileReads(),
    new NodeFileWrites(),
    problems,
  );
  trackForMemoryLeaks(sut, "NodeSelectionFile");
  return { sut, problems };
}

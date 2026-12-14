import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { NodeSelectionFile } from "../../../src/modules/files/node-selection-file.ts";
import type { Scope } from "../../../src/modules/personality/scope.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { HalfWritingMemoryFiles } from "../helpers/half-writing-memory-files.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";
import { RefusingMemoryFiles } from "../helpers/refusing-memory-files.ts";
import { TakenMemoryFiles } from "../helpers/taken-memory-files.ts";

const folder = "/home/personalities";
const selected = join(folder, "selected");
let files = new MemoryFiles();
let current = "/repo";

beforeEach(() => {
  files = new MemoryFiles();
  current = "/repo";
});

test("reads the name saved in the folder's selected file", async () => {
  const { sut } = makeSUT();
  files.texts.set(selected, "terse\n");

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
  files.texts.set(selected, "\n");

  const name = await sut.read();

  expect(name).toBeUndefined();
});

test("reads nothing from a selected file it cannot read, reporting it", async () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set(selected, "EISDIR");

  const name = await sut.read();

  expect(name).toBeUndefined();
  expect(problems.problems).toEqual([{ kind: "unreadable file", path: selected, reason: "EISDIR" }]);
});

test("reads the project's selected file in the current folder at each read", async () => {
  const { sut } = makeSUT("project");
  files.texts.set("/first/.omp/personalities/selected", "terse\n");
  files.texts.set("/second/.omp/personalities/selected", "friendly\n");

  current = "/first";
  const first = await sut.read();
  current = "/second";
  const second = await sut.read();

  expect([first, second]).toEqual(["terse", "friendly"]);
});

test("saves the name in the folder's selected file", async () => {
  const { sut } = makeSUT();

  const saved = await sut.write("terse");

  expect([saved, files.texts.get(selected)]).toEqual([true, "terse\n"]);
});

test("leaves the saved name whole, reporting it, when writing the new one fails halfway", async () => {
  files = new HalfWritingMemoryFiles();
  const { sut, problems } = makeSUT();
  files.texts.set(selected, "friendly\n");

  const saved = await sut.write("terse");

  expect([saved, files.texts.get(selected)]).toEqual([false, "friendly\n"]);
  expect(problems.problems).toEqual([{ kind: "unwritable file", path: selected, reason: "ENOSPC" }]);
});

test("removes no file it did not create, reporting it, when its temporary file's path is taken", async () => {
  const taken = new TakenMemoryFiles();
  files = taken;
  const { sut, problems } = makeSUT();
  files.texts.set(selected, "friendly\n");

  const saved = await sut.write("terse");

  expect([saved, files.texts.get(selected), taken.removed]).toEqual([false, "friendly\n", []]);
  expect(problems.problems).toEqual([{ kind: "unwritable file", path: selected, reason: "EEXIST" }]);
});

test("removes the folder's selected file", async () => {
  const { sut } = makeSUT();
  files.texts.set(selected, "terse\n");

  const removed = await sut.remove();

  expect([removed, files.texts.has(selected)]).toEqual(["changed", false]);
});

test("removes nothing, and says nothing changed, when the folder has no selected file", async () => {
  const { sut, problems } = makeSUT();

  const removed = await sut.remove();

  expect([removed, problems.problems]).toEqual(["unchanged", []]);
});

test("reports a selected file it cannot remove", async () => {
  files = new RefusingMemoryFiles();
  const { sut, problems } = makeSUT();

  const removed = await sut.remove();

  expect([removed, problems.problems]).toEqual([
    "failed",
    [{ kind: "unwritable file", path: selected, reason: "EACCES" }],
  ]);
});

function makeSUT(scope: Scope = "user") {
  const problems = new ProblemReporterSpy();
  const sut = new NodeSelectionFile(() => current, new PersonalityFoldersStub(folder), scope, files, files, problems);
  trackForMemoryLeaks(sut, "NodeSelectionFile");
  return { sut, problems };
}

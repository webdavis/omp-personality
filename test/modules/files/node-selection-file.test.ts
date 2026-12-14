import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeSelectionFile } from "../../../src/modules/files/node-selection-file.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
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

function aSelectedFile(text: string): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "selected"), text);
}

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new NodeSelectionFile(() => scratch, new PersonalityFoldersStub(folder), "user", problems);
  trackForMemoryLeaks(sut, "NodeSelectionFile");
  return { sut, problems };
}

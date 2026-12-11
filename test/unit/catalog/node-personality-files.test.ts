import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodePersonalityFiles } from "../../../src/catalog/node-personality-files.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("reads every Markdown file in each folder, with the folder's source", async () => {
  const { sut } = makeSUT();
  const project = aFolder("project", { "terse.md": "Short replies.", "notes.txt": "not a personality" });
  const user = aFolder("user", { "friendly.md": "Warm replies." });

  const read = await sut.read([
    { path: project, source: "project" },
    { path: user, source: "user" },
  ]);

  expect(read).toEqual({
    files: [
      { path: join(project, "terse.md"), source: "project", text: "Short replies." },
      { path: join(user, "friendly.md"), source: "user", text: "Warm replies." },
    ],
    problems: [],
  });
});

test("finds nothing in a folder that does not exist", async () => {
  const { sut } = makeSUT();

  const read = await sut.read([{ path: join(scratch, "no-such-folder"), source: "user" }]);

  expect(read).toEqual({ files: [], problems: [] });
});

test("skips a file it cannot read, naming it", async () => {
  const { sut } = makeSUT();
  const user = aFolder("user", { "friendly.md": "Warm replies." });
  mkdirSync(join(user, "broken.md"));

  const read = await sut.read([{ path: user, source: "user" }]);

  expect(read).toEqual({
    files: [{ path: join(user, "friendly.md"), source: "user", text: "Warm replies." }],
    problems: [`omp-personality: ${join(user, "broken.md")} cannot be read, so it is skipped: EISDIR`],
  });
});

test("skips a folder it cannot read, naming it, and reads the other folders", async () => {
  const { sut } = makeSUT();
  const project = join(aFolder("project", { personalities: "not a folder" }), "personalities");
  const user = aFolder("user", { "friendly.md": "Warm replies." });

  const read = await sut.read([
    { path: project, source: "project" },
    { path: user, source: "user" },
  ]);

  expect(read).toEqual({
    files: [{ path: join(user, "friendly.md"), source: "user", text: "Warm replies." }],
    problems: [`omp-personality: ${project} cannot be read, so its personalities are skipped: ENOTDIR`],
  });
});

test("copies a file into a folder it makes, keeping the file's name, and names the copy", async () => {
  const { sut } = makeSUT();
  const bundled = aFolder("bundled", { "terse.md": "Short replies." });
  const user = join(scratch, "agent", "personalities");

  const copy = await sut.copy(join(bundled, "terse.md"), user);

  expect(copy).toBe(join(user, "terse.md"));
  expect(readFileSync(copy, "utf8")).toBe("Short replies.");
});

test("names the file already in the folder as the copy, and leaves it as it is", async () => {
  const { sut } = makeSUT();
  const bundled = aFolder("bundled", { "terse.md": "Short replies." });
  const user = aFolder("user", { "terse.md": "The user's own." });

  const copy = await sut.copy(join(bundled, "terse.md"), user);

  expect(copy).toBe(join(user, "terse.md"));
  expect(readFileSync(copy, "utf8")).toBe("The user's own.");
});

function aFolder(name: string, files: Record<string, string>): string {
  const folder = join(scratch, name);
  mkdirSync(folder, { recursive: true });
  for (const [file, text] of Object.entries(files)) writeFileSync(join(folder, file), text);
  return folder;
}

function makeSUT() {
  const sut = new NodePersonalityFiles();
  trackForMemoryLeaks(sut, "NodePersonalityFiles");
  return { sut };
}

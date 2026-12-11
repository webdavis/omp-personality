import { expect, test } from "bun:test";
import { PersonalityCatalog } from "../../../src/catalog/personality-catalog.ts";
import { bodyOnly } from "../../helpers/frontmatter-stub.ts";
import { PersonalityFilesSpy } from "../../helpers/personality-files-spy.ts";
import { aPersonality } from "../../helpers/personalities.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("loads the personalities in the folders for the project, the project's first", async () => {
  const { sut, files } = makeSUT();
  files.files = [
    { path: "/repo/.omp/personalities/terse.md", source: "project", text: "Project terse." },
    { path: "/agent/personalities/terse.md", source: "user", text: "User terse." },
    { path: "/agent/personalities/friendly.md", source: "user", text: "User friendly." },
  ];

  const catalog = await sut.load("/repo");

  expect(files.messages).toEqual([
    [
      { path: "/repo/.omp/personalities", source: "project" },
      { path: "/agent/personalities", source: "user" },
      { path: "/package/personalities", source: "bundled" },
    ],
  ]);
  expect(catalog).toEqual({
    personalities: [
      { name: "friendly", text: "User friendly.", path: "/agent/personalities/friendly.md", source: "user" },
      { name: "terse", text: "Project terse.", path: "/repo/.omp/personalities/terse.md", source: "project" },
    ],
    problems: [],
  });
});

test("names the files it skipped, unreadable or malformed", async () => {
  const { sut, files } = makeSUT();
  files.problems = ["omp-personality: /agent/personalities/locked.md cannot be read, so it is skipped: EACCES"];
  files.files = [{ path: "/agent/personalities/broken.md", source: "user", text: "---\nname: [" }];

  const { problems } = await sut.load("/repo");

  expect(problems).toEqual([
    "omp-personality: /agent/personalities/locked.md cannot be read, so it is skipped: EACCES",
    "omp-personality: /agent/personalities/broken.md is malformed, so it is skipped: unexpected end of the stream",
  ]);
});

test.each(["project", "user"] as const)("edits a %s personality in its own file", async (source) => {
  const { sut, files } = makeSUT();

  const path = await sut.editablePathOf("/repo", aPersonality("terse", source));

  expect(path).toBe(`/${source}/terse.md`);
  expect(files.messages).toEqual([]);
});

test("copies a bundled personality into the user's folder, and edits the copy", async () => {
  const { sut, files } = makeSUT();

  const path = await sut.editablePathOf("/repo", aPersonality("terse", "bundled"));

  expect(path).toBe("/agent/personalities/terse.md");
  expect(files.messages).toEqual([{ copy: ["/bundled/terse.md", "/agent/personalities"] }]);
});

function makeSUT() {
  const files = new PersonalityFilesSpy();
  const sut = new PersonalityCatalog(files, bodyOnly, (cwd) => [
    { path: `${cwd}/.omp/personalities`, source: "project" },
    { path: "/agent/personalities", source: "user" },
    { path: "/package/personalities", source: "bundled" },
  ]);
  trackForMemoryLeaks(sut, "PersonalityCatalog");
  trackForMemoryLeaks(files, "PersonalityFilesSpy");
  return { sut, files };
}

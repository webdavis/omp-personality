import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FilePersonalityListing } from "../../../src/modules/files/file-personality-listing.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));
const user = join(scratch, "user");
const project = join(scratch, "repo");
const projectFolder = join(project, ".omp", "personalities");
const shipped = join(scratch, "shipped");

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("lists the user's personality with its name, description, place and file", () => {
  const { sut } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\n---\nShort replies.\n");

  const listed = sut.list();

  expect(listed).toEqual([{ name: "terse", description: "Pragmatic", place: "user", path: join(user, "terse.md") }]);
});

function aFile(folder: string, name: string, text: string): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, name), text);
}

function makeSUT() {
  const problems = new ProblemReporterSpy();
  const sut = new FilePersonalityListing(
    () => project,
    new PersonalityFoldersStub(user),
    shipped,
    new FrontmatterParserStub(),
    problems,
  );
  trackForMemoryLeaks(sut, "FilePersonalityListing");
  return { sut, problems };
}

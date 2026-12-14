import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { FileModelLists } from "../../../src/modules/files/file-model-lists.ts";
import type { Scope } from "../../../src/modules/personality/scope.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const user = "/home/personalities";
let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
});

test("lists the model globs each of the folder's personalities claims", () => {
  const { sut } = makeSUT();
  files.texts.set(join(user, "claude.md"), '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');
  files.texts.set(join(user, "gpt.md"), '---\nmodels: ["openai/*", "*gpt-5*"]\n---\nGPT replies.\n');

  const claims = sut.claims();

  expect(claims).toEqual([
    { name: "claude", models: ["anthropic/claude-*"] },
    { name: "gpt", models: ["openai/*", "*gpt-5*"] },
  ]);
});

test("passes over the folder's personalities that claim no models, and its other files", () => {
  const { sut } = makeSUT();
  files.texts.set(join(user, "claude.md"), '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');
  files.texts.set(join(user, "terse.md"), "Short replies.\n");
  files.texts.set(join(user, "selected"), "terse\n");

  const claims = sut.claims();

  expect(claims).toEqual([{ name: "claude", models: ["anthropic/claude-*"] }]);
});

test("lists the claims of the project's personalities in the current folder", () => {
  const { sut } = makeSUT("project");
  files.texts.set("/repo/.omp/personalities/claude.md", '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');

  const claims = sut.claims();

  expect(claims).toEqual([{ name: "claude", models: ["anthropic/claude-*"] }]);
});

test("lists no claims when the folder is not there", () => {
  const { sut } = makeSUT();

  const claims = sut.claims();

  expect(claims).toEqual([]);
});

test("passes over a personality whose models are not a list of model ids, reporting it as malformed", () => {
  const { sut, problems } = makeSUT();
  files.texts.set(join(user, "claude.md"), "---\nmodels: anthropic/claude-*\n---\nClaude replies.\n");
  files.texts.set(join(user, "gpt.md"), '---\nmodels: ["openai/*", 5]\n---\nGPT replies.\n');

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([
    [],
    [
      { kind: "malformed file", path: join(user, "claude.md"), reason: "models must be a list of model ids" },
      { kind: "malformed file", path: join(user, "gpt.md"), reason: "models must be a list of model ids" },
    ],
  ]);
});

test("passes over a personality whose frontmatter is malformed, reporting it", () => {
  const { sut, problems } = makeSUT();
  files.texts.set(join(user, "claude.md"), "---\na misplaced line\n---\nClaude replies.\n");

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([
    [],
    [{ kind: "malformed file", path: join(user, "claude.md"), reason: "unexpected line: a misplaced line" }],
  ]);
});

test("passes over a personality it cannot read, reporting it", () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set(join(user, "claude.md"), "EACCES");

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([
    [],
    [{ kind: "unreadable file", path: join(user, "claude.md"), reason: "EACCES" }],
  ]);
});

test("reports a personalities folder it cannot read, listing no claims", () => {
  const { sut, problems } = makeSUT();
  files.unreadable.set(user, "EACCES");

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([[], [{ kind: "unreadable folder", path: user, reason: "EACCES" }]]);
});

test("passes over a user personality's claim when a project personality of that name takes its place", () => {
  const { sut } = makeSUT();
  files.texts.set(join(user, "claude.md"), '---\nmodels: ["anthropic/*"]\n---\nClaude replies.\n');
  files.texts.set("/repo/.omp/personalities/claude.md", "The project's Claude.\n");

  const claims = sut.claims();

  expect(claims).toEqual([]);
});

test("keeps a user personality's claim when the project's personality of that name is malformed", () => {
  const { sut, problems } = makeSUT();
  files.texts.set(join(user, "claude.md"), '---\nmodels: ["anthropic/*"]\n---\nClaude replies.\n');
  files.texts.set("/repo/.omp/personalities/claude.md", "---\na misplaced line\n---\nThe project's Claude.\n");

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([[{ name: "claude", models: ["anthropic/*"] }], []]);
});

test.each([
  [
    '---\nreminder: Keep it short.\\nAnd plain.\nmodels: ["anthropic/*"]\n---\nClaude replies.\n',
    "reminder must be one line of text",
  ],
  ['---\ndescription: ["Claude"]\nmodels: ["anthropic/*"]\n---\nClaude replies.\n', "description must be text"],
])("passes over a claiming personality with another field of the wrong kind, reporting it: %p", (text, reason) => {
  const { sut, problems } = makeSUT();
  files.texts.set(join(user, "claude.md"), text);

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([
    [],
    [{ kind: "malformed file", path: join(user, "claude.md"), reason }],
  ]);
});

test("passes over a claiming personality whose name breaks the name rule or names a subcommand, reporting it", () => {
  const { sut, problems } = makeSUT();
  files.texts.set(join(user, "My Claude.md"), '---\nmodels: ["anthropic/*"]\n---\nClaude replies.\n');
  files.texts.set(join(user, "eval.md"), '---\nmodels: ["anthropic/*"]\n---\nClaude replies.\n');

  const claims = sut.claims();

  expect([claims, problems.problems]).toEqual([
    [],
    [
      { kind: "invalid name", name: "My Claude" },
      { kind: "malformed file", path: join(user, "eval.md"), reason: "eval is the name of a /personality subcommand" },
    ],
  ]);
});

test("lists the claim of a well-formed personality past a malformed one that claims the same model first", () => {
  const { sut } = makeSUT();
  files.texts.set(
    join(user, "a-claude.md"),
    '---\nreminder: Keep it short.\\nAnd plain.\nmodels: ["anthropic/*"]\n---\nA.\n',
  );
  files.texts.set(join(user, "b-claude.md"), '---\nmodels: ["anthropic/*"]\n---\nB.\n');

  const claims = sut.claims();

  expect(claims).toEqual([{ name: "b-claude", models: ["anthropic/*"] }]);
});

function makeSUT(scope: Scope = "user") {
  const problems = new ProblemReporterSpy();
  const sut = new FileModelLists(
    () => "/repo",
    new PersonalityFoldersStub(user),
    scope,
    files,
    new FrontmatterParserStub(),
    problems,
  );
  trackForMemoryLeaks(sut, "FileModelLists");
  return { sut, problems };
}

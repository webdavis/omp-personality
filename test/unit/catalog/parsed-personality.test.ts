import { expect, test } from "bun:test";
import { parsedPersonalityOf } from "../../../src/catalog/parsed-personality.ts";
import type { Frontmatter } from "../../../src/catalog/frontmatter.ts";

const A_FILE = { path: "/repo/.omp/personalities/short.md", source: "project" as const, text: "the file's text" };

test("reads a personality's name from its frontmatter, and its text from the body", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({ name: "terse" }));

  expect(parsed).toEqual({
    personality: {
      name: "terse",
      text: "Pragmatic, direct senior engineer.",
      path: "/repo/.omp/personalities/short.md",
      source: "project",
    },
  });
});

test("names a personality after its file when its frontmatter names none", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({}));

  expect(parsed).toEqual({
    personality: {
      name: "short",
      text: "Pragmatic, direct senior engineer.",
      path: "/repo/.omp/personalities/short.md",
      source: "project",
    },
  });
});

test("reads a personality's description from its frontmatter", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({ description: "Pragmatic, with replies kept short" }));

  expect(parsed).toMatchObject({ personality: { description: "Pragmatic, with replies kept short" } });
});

test("reads a personality's reminder from its frontmatter", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({ reminder: "Keep replies short." }));

  expect(parsed).toMatchObject({ personality: { reminder: "Keep replies short." } });
});

test("reads the models a personality is for from its frontmatter", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({ models: ["anthropic/claude-*", "*gpt-5*"] }));

  expect(parsed).toMatchObject({ personality: { models: ["anthropic/claude-*", "*gpt-5*"] } });
});

test("keeps the text without the blank lines around it", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({}, "\nPragmatic, direct senior engineer.\n\n"));

  expect(parsed).toMatchObject({ personality: { text: "Pragmatic, direct senior engineer." } });
});

test("names the file as malformed when its frontmatter cannot be read", () => {
  const unreadable: Frontmatter = () => {
    throw new Error("bad indentation of a mapping entry");
  };

  const parsed = parsedPersonalityOf(A_FILE, unreadable);

  expect(parsed).toEqual({
    problem:
      "omp-personality: /repo/.omp/personalities/short.md is malformed, so it is skipped: bad indentation of a mapping entry",
  });
});

test.each([
  ["name", { name: 7 }, "name must be text"],
  ["description", { description: ["short"] }, "description must be text"],
  ["reminder", { reminder: 3 }, "reminder must be text"],
])("names the file as malformed when its %s has the wrong type", (_, fields, reason) => {
  const parsed = parsedPersonalityOf(A_FILE, holding(fields));

  expect(parsed).toEqual({
    problem: `omp-personality: /repo/.omp/personalities/short.md is malformed, so it is skipped: ${reason}`,
  });
});

test("names the file as malformed when its reminder is more than one line", () => {
  const parsed = parsedPersonalityOf(A_FILE, holding({ reminder: "Keep replies short.\nAnd plain.\n" }));

  expect(parsed).toEqual({
    problem:
      "omp-personality: /repo/.omp/personalities/short.md is malformed, so it is skipped: reminder must be one line",
  });
});

test.each([
  ["text", { models: "anthropic/claude-*" }],
  ["a list holding other than text", { models: ["anthropic/claude-*", 5] }],
])("names the file as malformed when its models is %s", (_, fields) => {
  const parsed = parsedPersonalityOf(A_FILE, holding(fields));

  expect(parsed).toEqual({
    problem:
      "omp-personality: /repo/.omp/personalities/short.md is malformed, so it is skipped: models must be a list of model ids",
  });
});

function holding(fields: Record<string, unknown>, body = "Pragmatic, direct senior engineer."): Frontmatter {
  return () => ({ fields, body });
}

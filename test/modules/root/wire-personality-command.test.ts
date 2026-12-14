import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { wirePersonality } from "../../../src/modules/root/wire-personality.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));
const user = join(scratch, "user");
const shipped = join(scratch, "shipped");

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("/personality show shows the name, the file and the full text of the personality the user selected", async () => {
  const { omp } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\nreminder: Keep it short.\n---\nShort replies.\n");
  aFile(user, "selected", "terse\n");

  await omp.runCommand("personality", "show");

  expect(omp.notifications).toEqual([
    { text: `omp-personality: terse is in use, from ${join(user, "terse.md")}:\n\nShort replies.`, type: "info" },
  ]);
});

test("/personality alone sums up the personality in use, every personality's name and the usage", async () => {
  const { omp } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\n---\nShort replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "terse\n");

  await omp.runCommand("personality", "");

  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: terse is in use. Personalities: friendly, terse. Usage: /personality, /personality show, /personality <name>.",
      type: "info",
    },
  ]);
});

test("/personality --project warns that it takes no scope flag, with the usage", async () => {
  const { omp } = makeSUT();

  await omp.runCommand("personality", "--project");

  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: /personality takes no --project. Usage: /personality, /personality show, /personality <name>.",
      type: "warning",
    },
  ]);
});

test("/personality nonsense warns that no personality has the name, with the names to choose from", async () => {
  const { omp } = makeSUT();
  aFile(shipped, "terse.md", "Short replies.\n");

  await omp.runCommand("personality", "nonsense");

  expect(omp.notifications).toEqual([
    {
      text: 'omp-personality: there is no personality named "nonsense". Choose one of: terse.',
      type: "warning",
    },
  ]);
});

test("/personality completes every personality's name, the subcommand words and the scope flags, each with a hint", async () => {
  const { omp } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\n---\nShort replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
  await omp.emit("session_start");

  const completions = omp.completionsFor("personality", "");

  expect(completions).toEqual([
    { value: "friendly ", label: "friendly", description: "" },
    { value: "terse ", label: "terse", description: "Pragmatic" },
    { value: "show ", label: "show", description: "Show the personality in use" },
    { value: "--project ", label: "--project", description: "This project's personality" },
    { value: "--user ", label: "--user", description: "Your personality in every project" },
  ]);
});

test("/personality sh completes the show subcommand", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");

  const completions = omp.completionsFor("personality", "sh");

  expect(completions).toEqual([{ value: "show ", label: "show", description: "Show the personality in use" }]);
});

test("/personality -- completes the scope flags", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");

  const completions = omp.completionsFor("personality", "--");

  expect(completions).toEqual([
    { value: "--project ", label: "--project", description: "This project's personality" },
    { value: "--user ", label: "--user", description: "Your personality in every project" },
  ]);
});

test("/personality terse --project warns that choosing takes no scope flag, with the usage", async () => {
  const { omp } = makeSUT();

  await omp.runCommand("personality", "terse --project");

  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: /personality terse takes no --project. Usage: /personality, /personality show, /personality <name>.",
      type: "warning",
    },
  ]);
});

function aFile(folder: string, name: string, text: string): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, name), text);
}

function makeSUT() {
  const omp = new OmpFake();
  omp.cwd = join(scratch, "repo");
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
  });
  return { omp };
}

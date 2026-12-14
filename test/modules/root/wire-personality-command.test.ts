import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/root/wire-personality.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";

const scratch = "/scratch";
const user = join(scratch, "user");
const shipped = join(scratch, "shipped");

let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
});

test("/personality show shows the name, the file and the full text of the personality the user selected", async () => {
  const { omp } = makeSUT();
  aFile(user, "terse.md", "---\ndescription: Pragmatic\nreminder: Keep it short.\n---\nShort replies.\n");
  aFile(user, "selected", "terse\n");

  await omp.runCommand("personality", "show");

  expect(omp.notifications).toEqual([]);
  expect(omp.sent).toEqual([
    {
      customType: "omp-personality",
      content: `# terse\n\nIn use, from \`${join(user, "terse.md")}\`.\n\n**Reminder:** Keep it short.\n\nShort replies.`,
      display: true,
      excludeFromContext: true,
    },
  ]);
});

test("/personality alone, with no screen, sums up the personality in use, every personality's name and the usage", async () => {
  const { omp } = makeSUT();
  omp.hasUI = false;
  aFile(user, "terse.md", "---\ndescription: Pragmatic\n---\nShort replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "terse\n");

  await omp.runCommand("personality", "");

  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: terse is in use. Personalities: friendly, terse. Usage: /personality, /personality show, /personality off [--project | --user], /personality on, /personality edit <name>, /personality eval <name> [--limit <n>], /personality <name> [--project | --user].",
      type: "info",
    },
  ]);
});

test("/personality --project warns that it takes no scope flag, with the usage", async () => {
  const { omp } = makeSUT();

  await omp.runCommand("personality", "--project");

  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: /personality takes no --project. Usage: /personality, /personality show, /personality off [--project | --user], /personality on, /personality edit <name>, /personality eval <name> [--limit <n>], /personality <name> [--project | --user].",
      type: "warning",
    },
  ]);
});

test("/personality nonsense, with no screen, warns that no personality has the name, with the names to choose from", async () => {
  const { omp } = makeSUT();
  omp.hasUI = false;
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
    { value: "friendly ", label: "friendly", description: "(shipped)" },
    { value: "terse ", label: "terse", description: "Pragmatic (your folder)" },
    { value: "show ", label: "show", description: "Show the personality in use, with its file and full text" },
    { value: "off ", label: "off", description: "Use omp's own personality in this session" },
    { value: "on ", label: "on", description: "Use the personality in use before off again" },
    {
      value: "edit ",
      label: "edit",
      description: "Open a personality in your editor; a shipped one is copied to your folder first",
    },
    {
      value: "eval ",
      label: "eval",
      description: "Score a personality with the model in use: a review, then its replies to test prompts",
    },
    { value: "--project ", label: "--project", description: "Save it for this project" },
    { value: "--user ", label: "--user", description: "Save it for you, in every project" },
  ]);
});

test("/personality sh completes the show subcommand", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");

  const completions = omp.completionsFor("personality", "sh");

  expect(completions).toEqual([
    { value: "show ", label: "show", description: "Show the personality in use, with its file and full text" },
  ]);
});

test("/personality -- completes the scope flags", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");

  const completions = omp.completionsFor("personality", "--");

  expect(completions).toEqual([
    { value: "--project ", label: "--project", description: "Save it for this project" },
    { value: "--user ", label: "--user", description: "Save it for you, in every project" },
  ]);
});

function aFile(folder: string, name: string, text: string): void {
  files.texts.set(join(folder, name), text);
}

function makeSUT() {
  const omp = new OmpFake();
  omp.cwd = join(scratch, "repo");
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
    reads: files,
    writes: files,
    painters: new StatusLinePaintersFake(),
    pluginSettings: new PluginSettingsLoaderStub(),
    externalEditor: new ExternalEditorStub(),
    ai: new ModelCompleterSpy(),
    evalPrompts: "/package/evals/prompts.json",
  });
  return { omp };
}

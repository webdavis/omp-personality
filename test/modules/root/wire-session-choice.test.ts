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
const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];

let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
});

test("/personality <name> sets the personality for the session from the next turn", async () => {
  const { omp } = makeSUT();
  aFile(shipped, "terse.md", "---\nreminder: Keep it short.\n---\nShort replies.\n");
  await omp.emit("session_start");

  await omp.runCommand("personality", "terse");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(omp.notifications).toEqual([{ text: "omp-personality: terse is now set for this session.", type: "info" }]);
  expect(turn).toEqual({
    systemPrompt: ["# Engineering\n- Correctness.\n\n# Personality\nShort replies.\n\n⁂ Runtime\n- tools"],
    message: { customType: "omp-personality-reminder", content: "Keep it short.", display: false },
  });
});

test("the personality set for the session beats the one the user selected", async () => {
  const { omp } = makeSUT();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(user, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "friendly\n");
  await omp.emit("session_start");

  await omp.runCommand("personality", "terse");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

test("a session choice of a deleted personality falls through to the user's, with one warning", async () => {
  const { omp } = makeSUT();
  aFile(user, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "friendly\n");
  omp.appendEntry("omp-personality", { name: "deleted" });
  await omp.emit("session_start");

  const first = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });
  const second = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect([first, second]).toMatchObject([
    { systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] },
    { systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] },
  ]);
  expect(omp.notifications).toEqual([
    { text: 'omp-personality: there is no personality named "deleted", so it is skipped.', type: "warning" },
  ]);
});

test("reads the choices 0.1.0 recorded in a session: off there keeps omp's own personality", async () => {
  const { omp } = makeSUT();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(user, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "friendly\n");
  omp.appendEntry("omp-personality", { name: "terse" });
  omp.appendEntry("omp-personality", { off: true, previous: "terse" });
  await omp.emit("session_start");

  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toBeUndefined();
});

test("passes over a session choice that is both off and named, keeping the one before it", async () => {
  const { omp } = makeSUT();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
  omp.appendEntry("omp-personality", { name: "friendly" });
  omp.appendEntry("omp-personality", { off: true, name: "terse" });
  await omp.emit("session_start");

  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] });
});

test("/personality with an unknown name, with no screen, warns with the names to choose from and changes nothing", async () => {
  const { omp } = makeSUT();
  omp.hasUI = false;
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(user, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "friendly\n");
  await omp.emit("session_start");

  await omp.runCommand("personality", "gone");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(omp.notifications).toEqual([
    { text: 'omp-personality: there is no personality named "gone". Choose one of: friendly, terse.', type: "warning" },
  ]);
  expect(omp.entries).toEqual([]);
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] });
});

test("/personality with a name that breaks the name rule gives one warning", async () => {
  const { omp } = makeSUT();
  aFile(shipped, "terse.md", "Short replies.\n");
  await omp.emit("session_start");

  await omp.runCommand("personality", "Bad");

  expect(omp.notifications).toEqual([
    { text: 'omp-personality: there is no personality named "Bad". Choose one of: terse.', type: "warning" },
  ]);
});

test("a recorded session choice that breaks the name rule falls through to the user's, with one warning", async () => {
  const { omp } = makeSUT();
  aFile(user, "friendly.md", "Warm replies.\n");
  aFile(user, "selected", "friendly\n");
  omp.appendEntry("omp-personality", { name: "Bad" });
  await omp.emit("session_start");

  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] });
  expect(omp.notifications.map(({ text }) => text)).toEqual([
    'omp-personality: "Bad" is no valid personality name, so it is skipped. A name is lowercase letters, digits and dashes, and starts with a letter or digit.',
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

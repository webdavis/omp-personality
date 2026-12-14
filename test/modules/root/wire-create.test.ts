import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/root/wire-personality.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";

const user = "/home/personalities";
const shipped = "/package/personalities";
const project = "/repo/.omp/personalities";
const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];
let files = new MemoryFiles();
let editor = new ExternalEditorStub();

beforeEach(() => {
  files = new MemoryFiles();
  editor = new ExternalEditorStub();
  files.texts.set(join(shipped, "terse.md"), "Short replies.\n");
});

test("/personality <new name> --project, answered yes, creates it in the project from the template and chooses it", async () => {
  const omp = await aSession();
  omp.confirms = true;
  editor.edits = (path) => files.texts.set(path, `${files.texts.get(path)}Arr, matey.\n`);

  await omp.runCommand("personality", "pirate --project");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(editor.opened).toEqual([["vim", join(project, "pirate.md")]]);
  expect(omp.notifications).toEqual([
    { text: "omp-personality: pirate is created and is now this project's personality.", type: "info" },
  ]);
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("## Habits\nArr, matey.")] });
  expect(turn).toMatchObject({ systemPrompt: [expect.not.stringContaining("<!--")] });
});

test("/personality <new name>, answered no, creates nothing and changes nothing", async () => {
  const omp = await aSession();
  omp.confirms = false;

  await omp.runCommand("personality", "pirate");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect([[...files.texts.keys()], editor.opened, omp.notifications, turn]).toEqual([
    [join(shipped, "terse.md")],
    [],
    [],
    undefined,
  ]);
});

test("/personality <new name> keeps a malformed new personality, warns, and chooses nothing", async () => {
  const omp = await aSession();
  omp.confirms = true;
  editor.edits = (path) => files.texts.set(path, "---\na misplaced line\n---\nArr.\n");

  await omp.runCommand("personality", "pirate");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(files.texts.has(join(user, "pirate.md"))).toBe(true);
  expect(omp.notifications).toEqual([
    {
      text: `omp-personality: ${join(user, "pirate.md")} is malformed, so it is skipped: unexpected line: a misplaced line`,
      type: "warning",
    },
  ]);
  expect(turn).toBeUndefined();
});

async function aSession(): Promise<OmpFake> {
  const omp = new OmpFake();
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
    reads: files,
    writes: files,
    painters: new StatusLinePaintersFake(),
    pluginSettings: new PluginSettingsLoaderStub(),
    externalEditor: editor,
    ai: new ModelCompleterSpy(),
    evalPrompts: "/package/evals/prompts.json",
  });
  await omp.emit("session_start");
  return omp;
}

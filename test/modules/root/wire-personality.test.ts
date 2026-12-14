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
const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];

let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
});

test("puts the personality the user selected in omp's instructions and hands the model its reminder, hidden", async () => {
  const { omp } = makeSUT();
  aFile("terse.md", "---\nreminder: Keep it short.\n---\nShort replies.\n");
  aFile("selected", "terse\n");

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toEqual({
    systemPrompt: ["# Engineering\n- Correctness.\n\n# Personality\nShort replies.\n\n⁂ Runtime\n- tools"],
    message: { customType: "omp-personality-reminder", content: "Keep it short.", display: false },
  });
});

test("leaves omp's instructions as they are when the user selected nothing", async () => {
  const { omp } = makeSUT();
  aFile("terse.md", "---\nreminder: Keep it short.\n---\nShort replies.\n");

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toBeUndefined();
  expect(omp.notifications).toEqual([]);
});

test("warns once, and sends no reminder, when omp's instructions have no personality part", async () => {
  const { omp } = makeSUT();
  aFile("terse.md", "---\nreminder: Keep it short.\n---\nShort replies.\n");
  aFile("selected", "terse\n");
  const withoutPersonality = ["# Engineering\n- Correctness.\n\n⁂ Runtime\n- tools"];

  const first = await omp.emit("before_agent_start", { systemPrompt: withoutPersonality });
  const second = await omp.emit("before_agent_start", { systemPrompt: withoutPersonality });

  expect([first, second]).toEqual([undefined, undefined]);
  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: omp's prompt has no personality to swap, so terse cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default",
      type: "warning",
    },
  ]);
});

test("leaves a subagent's instructions to omp", async () => {
  const { omp } = makeSUT();
  aFile("terse.md", "---\nreminder: Keep it short.\n---\nShort replies.\n");
  aFile("selected", "terse\n");
  omp.agentKind = "sub";

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toBeUndefined();
});

function aFile(name: string, text: string): void {
  files.texts.set(join(user, name), text);
}

function makeSUT() {
  const omp = new OmpFake();
  omp.cwd = join(scratch, "repo");
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: join(scratch, "shipped"),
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

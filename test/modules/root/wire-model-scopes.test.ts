import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/root/wire-personality.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";

const user = "/home/personalities";
const shipped = "/package/personalities";
const project = "/repo/.omp/personalities";
const CLAUDE = { provider: "anthropic", id: "claude-opus-4-5" };
const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];
let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
});

test("a project personality that claims the model in use beats the project's saved choice", async () => {
  aFile(project, "claude.md", '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');
  aFile(project, "selected", "terse\n");
  const omp = await aSession(CLAUDE);

  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nClaude replies.")] });
});

test("the session's personality still beats one that claims the model in use", async () => {
  aFile(project, "claude.md", '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');
  const omp = await aSession(CLAUDE);

  await omp.runCommand("personality", "friendly");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] });
});

test("with a model no personality claims, the saved choice answers", async () => {
  aFile(project, "claude.md", '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');
  aFile(project, "selected", "terse\n");
  const omp = await aSession({ provider: "openai", id: "gpt-5.1" });

  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

test("with no model in use, a personality that claims every model answers nothing", async () => {
  aFile(project, "any.md", '---\nmodels: ["*"]\n---\nAny replies.\n');
  const omp = await aSession(undefined);

  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(turn).toBeUndefined();
});

test("a user personality that claims the model beats the user's saved choice, not the project's", async () => {
  aFile(user, "claude.md", '---\nmodels: ["anthropic/claude-*"]\n---\nClaude replies.\n');
  aFile(user, "selected", "terse\n");
  const omp = await aSession(CLAUDE);

  const users = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });
  aFile(project, "selected", "friendly\n");
  const projects = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect([users, projects]).toMatchObject([
    { systemPrompt: [expect.stringContaining("# Personality\nClaude replies.")] },
    { systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] },
  ]);
});

function aFile(folder: string, name: string, text: string): void {
  files.texts.set(join(folder, name), text);
}

async function aSession(model: OmpFake["model"]): Promise<OmpFake> {
  const omp = new OmpFake();
  omp.model = model;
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
  await omp.emit("session_start");
  return omp;
}

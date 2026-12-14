import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/root/wire-personality.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { HalfWritingMemoryFiles } from "../helpers/half-writing-memory-files.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";

const user = "/home/personalities";
const shipped = "/package/personalities";
const project = "/repo/.omp/personalities";
const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];
let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
});

test("/personality <name> --project saves it for the project, and a new session uses it", async () => {
  const first = await aSession();

  await first.runCommand("personality", "terse --project");
  const next = await aSession();
  const turn = await next.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(first.notifications).toEqual([
    { text: "omp-personality: terse is now this project's personality.", type: "info" },
  ]);
  expect(files.texts.get(join(project, "selected"))).toBe("terse\n");
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

test("/personality <name> --user saves it for the user, and a new session uses it", async () => {
  const first = await aSession();

  await first.runCommand("personality", "terse --user");
  const next = await aSession();
  const turn = await next.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(first.notifications).toEqual([
    { text: "omp-personality: terse is now your personality in every project.", type: "info" },
  ]);
  expect(files.texts.get(join(user, "selected"))).toBe("terse\n");
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

test("the session's personality beats the project's, which beats the user's", async () => {
  aFile(shipped, "plain.md", "Plain replies.\n");
  aFile(user, "selected", "plain\n");
  aFile(project, "selected", "terse\n");
  const omp = await aSession();

  const projects = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });
  await omp.runCommand("personality", "friendly");
  const sessions = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect([projects, sessions]).toMatchObject([
    { systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] },
    { systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] },
  ]);
});

test("/personality off gives omp's own personality, and /personality on gives back the one before", async () => {
  aFile(user, "selected", "terse\n");
  const omp = await aSession();

  await omp.runCommand("personality", "off");
  const off = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });
  await omp.runCommand("personality", "on");
  const on = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(omp.notifications).toEqual([
    { text: "omp-personality: off. omp's own personality applies from your next message.", type: "info" },
    { text: "omp-personality: terse applies again from your next message.", type: "info" },
  ]);
  expect(off).toBeUndefined();
  expect(on).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

test("/personality off --project removes the project's saved personality, so the user's answers", async () => {
  aFile(user, "selected", "friendly\n");
  aFile(project, "selected", "terse\n");
  const omp = await aSession();

  await omp.runCommand("personality", "off --project");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(omp.notifications).toEqual([
    { text: "omp-personality: this project's saved personality is cleared.", type: "info" },
  ]);
  expect(files.texts.has(join(project, "selected"))).toBe(false);
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] });
});

test("/personality on turns back on a personality 0.1.0 turned off in the session", async () => {
  const omp = new OmpFake();
  omp.appendEntry("omp-personality", { name: "terse" });
  omp.appendEntry("omp-personality", { off: true, previous: "terse" });
  await aSessionOn(omp);

  const off = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });
  await omp.runCommand("personality", "on");
  const on = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(off).toBeUndefined();
  expect(on).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
  expect(omp.entries.at(-1)).toEqual({ type: "custom", customType: "omp-personality", data: { name: "terse" } });
});

test("a save that fails halfway leaves the saved personality whole, with one warning", async () => {
  files = new HalfWritingMemoryFiles();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
  aFile(project, "selected", "friendly\n");
  const omp = await aSession();

  await omp.runCommand("personality", "terse --project");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(files.texts.get(join(project, "selected"))).toBe("friendly\n");
  expect(omp.notifications).toEqual([
    {
      text: `omp-personality: ${join(project, "selected")} cannot be written, so nothing changes: ENOSPC`,
      type: "warning",
    },
  ]);
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] });
});

test("/personality completes the scope flags after a name and after off, but not after on", async () => {
  const omp = await aSession();

  const labels = ["terse --", "off --", "on --"].map((prefix) =>
    (omp.completionsFor("personality", prefix) as { label: string }[]).map(({ label }) => label),
  );

  expect(labels).toEqual([["--project", "--user"], ["--project", "--user"], []]);
});

function aFile(folder: string, name: string, text: string): void {
  files.texts.set(join(folder, name), text);
}

async function aSession(): Promise<OmpFake> {
  return aSessionOn(new OmpFake());
}

async function aSessionOn(omp: OmpFake): Promise<OmpFake> {
  omp.cwd = "/repo";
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

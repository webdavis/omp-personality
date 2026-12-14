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
import { aStatusLine, StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";

const user = "/home/personalities";
const shipped = "/package/personalities";
let files = new MemoryFiles();
let painters = new StatusLinePaintersFake();
let pluginSettings = new PluginSettingsLoaderStub();

beforeEach(() => {
  files = new MemoryFiles();
  painters = new StatusLinePaintersFake();
  pluginSettings = new PluginSettingsLoaderStub();
  files.texts.set(join(shipped, "terse.md"), "Short replies.\n");
});

test("the status chip shows the personality in use, and goes once omp's own applies after off", async () => {
  const omp = await aSession();

  await omp.runCommand("personality", "terse");
  const chosen = omp.status;
  await omp.runCommand("personality", "off");

  expect([chosen, omp.status]).toEqual(["<accent>personality: terse</accent>", undefined]);
});

test("the status chip adds the average words of the main agent's last replies", async () => {
  const omp = await aSession();
  await omp.runCommand("personality", "terse");

  await omp.emit("agent_end", { messages: [aReply("Renamed it.")] });
  await omp.emit("agent_end", { messages: [aReply("Renamed notes.md to todo.md here.")] });

  expect(omp.status).toBe("<accent>personality: terse · 4w</accent>");
});

test("the status chip counts no subagent's reply", async () => {
  const omp = await aSession();
  await omp.runCommand("personality", "terse");

  omp.agentKind = "sub";
  await omp.emit("agent_end", { messages: [aReply("Renamed it.")] });
  omp.agentKind = "main";
  await omp.runCommand("personality", "terse");

  expect(omp.status).toBe("<accent>personality: terse</accent>");
});

test("the status chip stays hidden when omp's plugin settings set showStatus to false", async () => {
  pluginSettings.settings.set("@webdavis/omp-personality in /repo", { showStatus: false });
  const omp = await aSession();

  await omp.runCommand("personality", "terse");

  expect(omp.status).toBeUndefined();
});

test("the status chip forgets the replies' words when omp switches to another session", async () => {
  const omp = await aSession();
  await omp.runCommand("personality", "terse");
  await omp.emit("agent_end", { messages: [aReply("Renamed it.")] });

  await omp.emit("session_switch");

  expect(omp.status).toBe("<accent>personality: terse</accent>");
});

test("omp gets its own status line painters back when it ends the session", async () => {
  const ompsPainter = painters.painterFor(aStatusLine([]));
  const omp = await aSession();
  await omp.runCommand("personality", "terse");
  const watching = painters.painterFor(aStatusLine([]));

  await omp.emit("session_shutdown");

  expect(watching).not.toBe(ompsPainter);
  expect(painters.painterFor(aStatusLine([]))).toBe(ompsPainter);
});

test("a reply that ends before any session starts draws the chip without failing", async () => {
  const omp = new OmpFake();
  wire(omp);

  await omp.emit("agent_end", { messages: [aReply("Renamed it.")] });

  expect(omp.status).toBe("<accent>2w</accent>");
});

function aReply(text: string) {
  return { role: "assistant", content: [{ type: "text", text }] };
}

async function aSession(): Promise<OmpFake> {
  const omp = new OmpFake();
  wire(omp);
  await omp.emit("session_start");
  return omp;
}

function wire(omp: OmpFake): void {
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
    reads: files,
    writes: files,
    painters,
    pluginSettings,
    externalEditor: new ExternalEditorStub(),
    ai: new ModelCompleterSpy(),
    evalPrompts: "/package/evals/prompts.json",
  });
}

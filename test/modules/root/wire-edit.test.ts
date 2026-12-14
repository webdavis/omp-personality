import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/modules/root/wire-personality.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";

const user = "/home/personalities";
const shipped = "/package/personalities";
let files = new MemoryFiles();
let editor = new ExternalEditorStub();

beforeEach(() => {
  files = new MemoryFiles();
  editor = new ExternalEditorStub();
  files.texts.set(join(shipped, "terse.md"), "Short replies.\n");
});

test("/personality edit on a shipped personality copies it to the user's folder, then opens the copy", async () => {
  const omp = await aSession();

  await omp.runCommand("personality", "edit terse");

  expect(files.texts.get(join(user, "terse.md"))).toBe("Short replies.\n");
  expect(editor.opened).toEqual([["vim", join(user, "terse.md")]]);
  expect(omp.notifications).toEqual([
    {
      text: `omp-personality: closed ${join(user, "terse.md")}. Changes to terse apply from your next message.`,
      type: "info",
    },
  ]);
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
  });
  await omp.emit("session_start");
  return omp;
}

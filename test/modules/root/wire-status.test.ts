import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/modules/root/wire-personality.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";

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

async function aSession(): Promise<OmpFake> {
  const omp = new OmpFake();
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
    reads: files,
    writes: files,
    painters,
    pluginSettings,
  });
  await omp.emit("session_start");
  return omp;
}

import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../src/root/wire-personality.ts";
import { rootPorts } from "../helpers/root-ports.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { HalfWritingMemoryFiles } from "../helpers/half-writing-memory-files.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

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

test("/personality edit warns, and opens no editor, when a shipped personality cannot be copied", async () => {
  files = new HalfWritingMemoryFiles();
  files.texts.set(join(shipped, "terse.md"), "Short replies.\n");
  const omp = await aSession();

  await omp.runCommand("personality", "edit terse");

  expect(editor.opened).toEqual([]);
  expect(omp.notifications).toEqual([
    {
      text: `omp-personality: ${join(shipped, "terse.md")} cannot be copied to your folder, so the editor does not open: ENOSPC`,
      type: "warning",
    },
  ]);
});

test("/personality edit warns, and does not fail, when the editor cannot start", async () => {
  editor.exit = Object.assign(new Error("spawn vim ENOENT"), { code: "ENOENT" });
  const omp = await aSession();

  const running = omp.runCommand("personality", "edit terse");

  await expect(running).resolves.toBeUndefined();
  expect(omp.notifications).toEqual([
    {
      text: `omp-personality: the editor cannot start, so ${join(user, "terse.md")} does not open: ENOENT`,
      type: "warning",
    },
  ]);
});

async function aSession(): Promise<OmpFake> {
  const omp = new OmpFake();
  wirePersonality(omp as never, rootPorts({ user, shipped, files, externalEditor: editor }));
  await omp.emit("session_start");
  return omp;
}

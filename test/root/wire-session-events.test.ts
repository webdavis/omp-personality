import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../src/root/wire-personality.ts";
import { rootPorts } from "../helpers/root-ports.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

const user = "/home/personalities";
const shipped = "/package/personalities";
const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];
let files = new MemoryFiles();

beforeEach(() => {
  files = new MemoryFiles();
  aFile(shipped, "terse.md", "Short replies.\n");
  aFile(shipped, "friendly.md", "Warm replies.\n");
});

test("after /move, the next turn uses the personality saved in the new folder's project", async () => {
  aFile("/repo/.omp/personalities", "selected", "terse\n");
  aFile("/moved/.omp/personalities", "selected", "friendly\n");
  const omp = await aSession();

  const before = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });
  omp.cwd = "/moved";
  const after = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect([before, after, omp.status]).toMatchObject([
    { systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] },
    { systemPrompt: [expect.stringContaining("# Personality\nWarm replies.")] },
    "<accent>personality: friendly</accent>",
  ]);
});

function aFile(folder: string, name: string, text: string): void {
  files.texts.set(join(folder, name), text);
}

async function aSession(): Promise<OmpFake> {
  const omp = new OmpFake();
  wirePersonality(omp as never, rootPorts({ user, shipped, files }));
  await omp.emit("session_start");
  return omp;
}

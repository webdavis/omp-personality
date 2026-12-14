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
  files.texts.set(join(shipped, "terse.md"), "---\ndescription: Pragmatic\n---\nShort replies.\n");
  files.texts.set(join(shipped, "friendly.md"), "Warm replies.\n");
});

test("/personality alone opens the picker, and the personality picked applies to the session", async () => {
  const omp = await aSession();
  omp.picked = "terse";

  await omp.runCommand("personality", "");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(omp.selects.map(({ options }) => options)).toEqual([
    [
      { label: "friendly", description: "shipped" },
      { label: "terse", description: "Pragmatic · shipped" },
      { label: "omp's own personality (in use)", description: "turn the personality off" },
    ],
  ]);
  expect(omp.notifications).toEqual([{ text: "omp-personality: terse is now set for this session.", type: "info" }]);
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

test("a cancelled picker changes nothing", async () => {
  const omp = await aSession();
  await omp.runCommand("personality", "terse");

  await omp.runCommand("personality", "");
  const turn = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(omp.notifications).toHaveLength(1);
  expect(turn).toMatchObject({ systemPrompt: [expect.stringContaining("# Personality\nShort replies.")] });
});

async function aSession(): Promise<OmpFake> {
  const omp = new OmpFake();
  wirePersonality(omp as never, rootPorts({ user, shipped, files }));
  await omp.emit("session_start");
  return omp;
}

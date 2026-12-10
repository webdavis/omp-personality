import { expect, test } from "bun:test";
import personality from "../../src/personality.ts";
import { OmpSpy } from "../helpers/omp-spy.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 10_000;
const OMP_PROMPT = ["# Personality\nomp's own personality.\n\n⁂ Runtime"];

test(
  "wires the bundled personalities through omp's own modules",
  async () => {
    const omp = new OmpSpy();
    await personality(omp as never);
    await omp.emit("session_start");

    await omp.runCommand("personality", "terse");
    const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

    expect(result.systemPrompt[0]).toStartWith("# Personality\nPragmatic, direct senior engineer");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

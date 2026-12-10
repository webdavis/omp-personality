import { expect, test } from "bun:test";
import { withPersonality } from "../../../src/prompt/personality-block.ts";

const BEFORE = "You are omp's trusted coding assistant.\n\n# Engineering\n- Correctness, then maintainability.\n\n";
const AFTER = "\n\n⁂ Runtime\n# Skills & Rules\n- a skill";

test("puts the personality's text in place of the text in omp's personality block", () => {
  const prompt = [
    `${BEFORE}# Personality\nEvidence-first terse engineer.\n\n# Tone\n- Fragments.${AFTER}`,
    "the next block",
  ];

  const replaced = withPersonality(prompt, "Warm, supportive collaborator.");

  expect(replaced).toEqual([`${BEFORE}# Personality\nWarm, supportive collaborator.${AFTER}`, "the next block"]);
});

test("finds nothing to replace when omp's prompt has no personality block", () => {
  const prompt = [`${BEFORE.trimEnd()}${AFTER}`];

  const replaced = withPersonality(prompt, "Warm, supportive collaborator.");

  expect(replaced).toBeUndefined();
});

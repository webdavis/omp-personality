import { expect, test } from "bun:test";
import { withPersonality } from "../../src/prompt/personality-block.ts";

const BUILDING_OMP_S_PROMPT_TAKES_LONGER_THAN_A_UNIT_TEST = 10_000;

test(
  "omp still renders its personality block where the personality's text can replace it",
  async () => {
    const { buildSystemPrompt } = await import("@oh-my-pi/pi-coding-agent/system-prompt");
    const { systemPrompt } = await buildSystemPrompt({
      personality: "default",
      cwd: import.meta.dir,
      contextFiles: [],
      skills: [],
      activeRepoContext: null,
    });

    const replaced = withPersonality(systemPrompt, "A personality's own text.")?.join("\n");

    expect(replaced).toContain("# Personality\nA personality's own text.\n\n⁂ Runtime");
    expect(replaced).not.toContain("Evidence-first terse engineer");
  },
  BUILDING_OMP_S_PROMPT_TAKES_LONGER_THAN_A_UNIT_TEST,
);

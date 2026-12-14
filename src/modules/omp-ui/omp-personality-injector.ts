import type { BeforeAgentStartEventResult, ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import { withPersonality } from "./personality-part.ts";

export class OmpPersonalityInjector {
  constructor(
    private readonly selector: PersonalitySelector,
    private readonly reporter: ProblemReporter,
  ) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("before_agent_start", async ({ systemPrompt }): Promise<BeforeAgentStartEventResult> => {
      const personality = (await this.selector.select())!;
      return { systemPrompt: withPersonality(systemPrompt, personality.instructions) };
    });
  }
}

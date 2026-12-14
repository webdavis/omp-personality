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
    omp.on(
      "before_agent_start",
      async ({ systemPrompt }, { agent }): Promise<BeforeAgentStartEventResult | undefined> => {
        if (agent.kind !== "main") return undefined;
        const personality = await this.selector.select();
        if (!personality) return undefined;
        const { name, instructions, reminder } = personality;
        const personalized = withPersonality(systemPrompt, instructions);
        if (!personalized) {
          this.reporter.report({ kind: "no personality part", name });
          return undefined;
        }
        return {
          systemPrompt: personalized,
          ...(reminder && { message: { customType: "omp-personality-reminder", content: reminder, display: false } }),
        };
      },
    );
  }
}

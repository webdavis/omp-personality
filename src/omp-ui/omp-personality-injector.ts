import type { BeforeAgentStartEventResult, ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import { withPersonality } from "./personality-part.ts";

export class OmpPersonalityInjector {
  constructor(
    private readonly context: OmpContext,
    private readonly selector: PersonalitySelector,
    private readonly reporter: ProblemReporter,
  ) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("before_agent_start", async ({ systemPrompt }, ctx): Promise<BeforeAgentStartEventResult | undefined> => {
      if (ctx.agent.kind !== "main") return undefined;
      this.context.update(ctx);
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
    });
  }
}

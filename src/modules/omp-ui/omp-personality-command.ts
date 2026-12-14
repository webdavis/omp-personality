import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { PersonalityCommand } from "../command/personality-command.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";

export class OmpPersonalityCommand {
  constructor(
    private readonly context: OmpContext,
    private readonly command: PersonalityCommand,
  ) {}

  register(omp: Pick<ExtensionAPI, "registerCommand">): void {
    omp.registerCommand("personality", {
      description: "Show the personality in use, or sum up every personality",
      getArgumentCompletions: (prefix) =>
        this.command.completions(prefix).map(({ label, hint }) => ({ value: `${label} `, label, description: hint })),
      handler: (args, ctx) => {
        this.context.update(ctx);
        return this.command.run(args);
      },
    });
  }
}

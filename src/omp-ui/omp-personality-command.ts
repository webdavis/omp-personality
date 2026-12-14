import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { PersonalityCommand } from "../command/personality-command.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { CommandHints } from "../presentation/command-hints.ts";
import type { StatusRefresh } from "./status-refresh.ts";

export class OmpPersonalityCommand {
  constructor(
    private readonly context: OmpContext,
    private readonly command: PersonalityCommand,
    private readonly hints: CommandHints,
    private readonly status: StatusRefresh,
  ) {}

  register(omp: Pick<ExtensionAPI, "registerCommand">): void {
    omp.registerCommand("personality", {
      description: this.hints.description,
      getArgumentCompletions: (prefix) => {
        const before = prefix.slice(0, prefix.lastIndexOf(" ") + 1);
        return this.command
          .completions(prefix)
          .map(({ label, hint }) => ({ value: `${before}${label} `, label, description: hint }));
      },
      handler: async (args, ctx) => {
        this.context.update(ctx);
        await this.command.run(args);
        await this.status.refresh();
      },
    });
  }
}

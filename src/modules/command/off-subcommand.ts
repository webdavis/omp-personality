import type { OffOutput } from "../presentation/off-output.ts";
import type { PersonalityOff } from "./personality-off.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class OffSubcommand implements Subcommand {
  readonly word = "off";
  readonly takesScope = true;

  constructor(
    private readonly personality: PersonalityOff,
    private readonly output: OffOutput,
  ) {}

  async run({ scope }: SubcommandInput): Promise<void> {
    const change = await this.personality.off(scope);
    if (!scope) return this.output.off();
    if (change === "changed") return this.output.cleared(scope);
    if (change === "unchanged") this.output.nothingSaved(scope);
  }
}

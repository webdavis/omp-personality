import type { CommandProblemOutput } from "../presentation/command-problem-output.ts";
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
    private readonly problems: CommandProblemOutput,
  ) {}

  async run({ words, scope, usage }: SubcommandInput): Promise<void> {
    if (words.length > 0) return this.problems.report({ kind: "words not taken", word: this.word, words, usage });
    const change = await this.personality.off(scope);
    if (!scope) return this.output.off();
    if (change === "changed") return this.output.cleared(scope);
    if (change === "unchanged") this.output.nothingSaved(scope);
  }
}

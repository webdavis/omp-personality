import type { CommandProblemOutput } from "../presentation/command-problem-output.ts";
import type { OnOutput } from "../presentation/on-output.ts";
import type { PersonalityOn } from "./personality-on.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class OnSubcommand implements Subcommand {
  readonly word = "on";
  readonly takesScope = false;

  constructor(
    private readonly personality: PersonalityOn,
    private readonly output: OnOutput,
    private readonly problems: CommandProblemOutput,
  ) {}

  async run({ words, usage }: SubcommandInput): Promise<void> {
    if (words.length > 0) return this.problems.report({ kind: "words not taken", word: this.word, words, usage });
    const resumed = await this.personality.on();
    if (resumed === false) return;
    if (resumed === undefined) return this.output.nothingToTurnOn();
    this.output.on(resumed);
  }
}

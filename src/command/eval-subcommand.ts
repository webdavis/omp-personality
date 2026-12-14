import type { Evaluator } from "../eval/evaluator.ts";
import type { CommandHints } from "../presentation/command-hints.ts";
import type { EvalOutput } from "../presentation/eval-output.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class EvalSubcommand implements Subcommand {
  readonly word = "eval";
  readonly takesScope = false;

  constructor(
    private readonly listing: PersonalityListing,
    private readonly evaluator: Evaluator,
    private readonly output: EvalOutput,
    private readonly hints: CommandHints,
  ) {}

  async run({ words }: SubcommandInput): Promise<void> {
    const [name = "", , limit = "5"] = words;
    this.output.report(await this.evaluator.run(name, Number(limit), this.output));
  }
}

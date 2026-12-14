import type { Evaluator } from "../eval/evaluator.ts";
import type { CommandHints } from "../presentation/command-hints.ts";
import type { EvalOutput } from "../presentation/eval-output.ts";
import type { Completion } from "./completion.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

const DEFAULT_LIMIT = 5;

export class EvalSubcommand implements Subcommand {
  readonly word = "eval";
  readonly takesScope = false;
  readonly takesName = true;
  readonly options = ["--limit <n>"];

  constructor(
    private readonly listing: PersonalityListing,
    private readonly evaluator: Evaluator,
    private readonly output: EvalOutput,
    private readonly hints: CommandHints,
  ) {}

  async run({ words }: SubcommandInput): Promise<void> {
    const [name = "", ...rest] = words;
    const names = this.listing.list().map((each) => each.name);
    if (!names.includes(name)) return this.output.unknown(name, names);
    const most = this.evaluator.size();
    const limit = rest.length === 0 ? Math.min(DEFAULT_LIMIT, most) : limitOf(rest);
    if (limit === undefined || limit < 1 || limit > most) return this.output.badLimit(most);
    this.output.report(await this.evaluator.run(name, limit, this.output));
  }

  completions(): Completion[] {
    return this.listing
      .list()
      .map(({ name, description, place }) => ({ label: name, hint: this.hints.nameHint(description, place) }));
  }
}

function limitOf([option, count, ...rest]: string[]): number | undefined {
  if (option !== "--limit" || count === undefined || rest.length > 0 || !/^\d+$/.test(count)) return undefined;
  return Number(count);
}

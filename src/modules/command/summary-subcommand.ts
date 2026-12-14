import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { SummaryOutput } from "../presentation/summary-output.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class SummarySubcommand implements Subcommand {
  readonly word = "";
  readonly hint = "";
  readonly takesScope = false;

  constructor(
    private readonly selector: PersonalitySelector,
    private readonly listing: PersonalityListing,
    private readonly output: SummaryOutput,
  ) {}

  async run({ usage }: SubcommandInput): Promise<void> {
    const inUse = (await this.selector.select())?.name;
    this.output.summarize({ inUse, names: this.listing.list().map(({ name }) => name), usage });
  }
}

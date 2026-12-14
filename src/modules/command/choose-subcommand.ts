import type { ChooseOutput } from "../presentation/choose-output.ts";
import type { Completion } from "./completion.ts";
import type { Fallback } from "./fallback.ts";
import type { PersonalityChooser } from "./personality-chooser.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class ChooseSubcommand implements Fallback {
  readonly takesScope = false;

  constructor(
    private readonly chooser: PersonalityChooser,
    private readonly listing: PersonalityListing,
    private readonly output: ChooseOutput,
  ) {}

  async run({ words }: SubcommandInput): Promise<void> {
    const name = words.join(" ");
    if (await this.chooser.choose(name)) return this.output.chosen(name);
    this.output.unknown(
      name,
      this.listing.list().map((listed) => listed.name),
    );
  }

  completions(): Completion[] {
    return this.listing.list().map(({ name, description }) => ({ label: name, hint: description ?? "" }));
  }
}

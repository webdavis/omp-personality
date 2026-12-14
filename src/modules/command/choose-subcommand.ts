import type { ChooseOutput } from "../presentation/choose-output.ts";
import type { Completion } from "./completion.ts";
import type { Fallback } from "./fallback.ts";
import type { PersonalityChooser } from "./personality-chooser.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class ChooseSubcommand implements Fallback {
  readonly takesScope = true;

  constructor(
    private readonly chooser: PersonalityChooser,
    private readonly listing: PersonalityListing,
    private readonly output: ChooseOutput,
  ) {}

  async run({ words, scope }: SubcommandInput): Promise<void> {
    const name = words.join(" ");
    const names = this.listing.list().map((listed) => listed.name);
    if (!names.includes(name)) return this.output.unknown(name, names);
    if (await this.chooser.choose(name, scope)) this.output.chosen(name, scope);
  }

  completions(): Completion[] {
    return this.listing.list().map(({ name, description }) => ({ label: name, hint: description ?? "" }));
  }
}

import type { CommandHints } from "../presentation/command-hints.ts";
import type { ChooseOutput } from "../presentation/choose-output.ts";
import type { Completion } from "./completion.ts";
import type { Fallback } from "./fallback.ts";
import type { PersonalityCreator } from "./personality-creator.ts";
import type { PersonalityChooser } from "./personality-chooser.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

const NEW_NAME = /^[a-z0-9][a-z0-9-]*$/;
const RESERVED = ["off", "on", "show", "edit", "eval"];

export class ChooseSubcommand implements Fallback {
  readonly takesScope = true;

  constructor(
    private readonly chooser: PersonalityChooser,
    private readonly listing: PersonalityListing,
    private readonly output: ChooseOutput,
    private readonly creator: PersonalityCreator,
    private readonly hints: CommandHints,
  ) {}

  async run({ words, scope }: SubcommandInput): Promise<void> {
    const name = words.join(" ");
    const names = this.listing.list().map((listed) => listed.name);
    if (!names.includes(name)) {
      if (RESERVED.includes(name)) return this.output.reserved(name);
      if (NEW_NAME.test(name) && (await this.creator.create(name, scope))) return;
      return this.output.unknown(name, names);
    }
    if (await this.chooser.choose(name, scope)) this.output.chosen(name, scope);
  }

  completions(): Completion[] {
    return this.listing
      .list()
      .map(({ name, description, place }) => ({ label: name, hint: this.hints.nameHint(description, place) }));
  }
}

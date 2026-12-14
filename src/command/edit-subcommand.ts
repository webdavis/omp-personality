import type { CommandHints } from "../presentation/command-hints.ts";
import type { EditOutput } from "../presentation/edit-output.ts";
import type { Completion } from "./completion.ts";
import type { EditablePersonalities } from "./editable-personalities.ts";
import type { Editor } from "./editor.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class EditSubcommand implements Subcommand {
  readonly word = "edit";
  readonly takesScope = false;
  readonly takesName = true;

  constructor(
    private readonly listing: PersonalityListing,
    private readonly files: EditablePersonalities,
    private readonly editor: Editor,
    private readonly output: EditOutput,
    private readonly hints: CommandHints,
  ) {}

  async run({ words }: SubcommandInput): Promise<void> {
    const name = words.join(" ");
    const listing = this.listing.list();
    const listed = listing.find((each) => each.name === name);
    if (!listed)
      return this.output.unknown(
        name,
        listing.map((each) => each.name),
      );
    const path = await this.files.editablePath(listed);
    if (path === undefined) return;
    if (!(await this.editor.open(path))) return;
    if (this.files.check(path)) this.output.closed(name, path);
  }

  completions(): Completion[] {
    return this.listing
      .list()
      .map(({ name, description, place }) => ({ label: name, hint: this.hints.nameHint(description, place) }));
  }
}

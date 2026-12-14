import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { PickerRows } from "../presentation/picker-rows.ts";
import type { Fallback } from "./fallback.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { Picker } from "./picker.ts";
import type { Subcommand } from "./subcommand.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class PickSubcommand implements Subcommand {
  readonly word = "";
  readonly takesScope = false;

  constructor(
    private readonly selector: PersonalitySelector,
    private readonly listing: PersonalityListing,
    private readonly rows: PickerRows,
    private readonly picker: Picker,
    private readonly choose: Fallback,
    private readonly off: Fallback,
    private readonly summary: Fallback,
  ) {}

  async run(input: SubcommandInput): Promise<void> {
    const { usage } = input;
    const inUse = (await this.selector.select())?.name;
    const picked = await this.picker.pick(this.rows.menuOf(this.listing.list(), inUse));
    if (picked === "no screen") return this.summary.run(input);
    if (typeof picked !== "object") return;
    if ("choose" in picked) return this.choose.run({ words: [picked.choose], scope: undefined, usage });
    await this.off.run({ words: [], scope: undefined, usage });
  }
}

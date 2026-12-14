import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { ShowOutput } from "../presentation/show-output.ts";
import type { Subcommand } from "./subcommand.ts";

export class ShowSubcommand implements Subcommand {
  readonly word = "show";
  readonly hint = "Show the personality in use";
  readonly takesScope = false;

  constructor(
    private readonly selector: PersonalitySelector,
    private readonly output: ShowOutput,
  ) {}

  async run(): Promise<void> {
    const { name, path, instructions } = (await this.selector.select())!;
    this.output.inUse({ name, path, instructions });
  }
}

import type { OnOutput } from "../presentation/on-output.ts";
import type { PersonalityOn } from "./personality-on.ts";
import type { Subcommand } from "./subcommand.ts";

export class OnSubcommand implements Subcommand {
  readonly word = "on";
  readonly takesScope = false;

  constructor(
    private readonly personality: PersonalityOn,
    private readonly output: OnOutput,
  ) {}

  async run(): Promise<void> {
    const resumed = await this.personality.on();
    this.output.on(resumed!);
  }
}

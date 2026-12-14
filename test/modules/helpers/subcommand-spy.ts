import type { Completion } from "../../../src/modules/command/completion.ts";
import type { Subcommand } from "../../../src/modules/command/subcommand.ts";
import type { SubcommandInput } from "../../../src/modules/command/subcommand-input.ts";

export class SubcommandSpy implements Subcommand {
  readonly inputs: SubcommandInput[] = [];

  constructor(
    readonly word: string,
    readonly hint = "",
    readonly takesScope = false,
    private readonly completed: Completion[] = [],
  ) {}

  async run(input: SubcommandInput): Promise<void> {
    this.inputs.push(input);
  }

  completions(): Completion[] {
    return this.completed;
  }
}

import type { Completion } from "../../../src/command/completion.ts";
import type { Subcommand } from "../../../src/command/subcommand.ts";
import type { SubcommandInput } from "../../../src/command/subcommand-input.ts";

export class SubcommandSpy implements Subcommand {
  readonly inputs: SubcommandInput[] = [];
  takesName = false;
  options: readonly string[] | undefined;

  constructor(
    readonly word: string,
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

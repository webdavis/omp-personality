import type { CommandProblemOutput } from "../presentation/command-problem-output.ts";
import type { UsageEntry } from "../presentation/usage-entry.ts";
import type { CommandLine } from "./command-line.ts";
import type { Fallback } from "./fallback.ts";
import type { Subcommand } from "./subcommand.ts";

export class PersonalityCommand {
  constructor(
    private readonly subcommands: readonly Subcommand[],
    private readonly fallback: Fallback,
    private readonly line: CommandLine,
    private readonly problems: CommandProblemOutput,
  ) {}

  async run(args: string): Promise<void> {
    const { words } = this.line.read(args);
    const [word = "", ...rest] = words;
    const subcommand = this.subcommands.find((each) => each.word === word);
    if (!subcommand) return this.fallback.run({ words, scope: undefined, usage: this.usage() });
    await subcommand.run({ words: rest, scope: undefined, usage: this.usage() });
  }

  private usage(): UsageEntry[] {
    return this.subcommands.map(({ word }) => ({ word, flags: [] }));
  }
}

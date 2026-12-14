import type { CommandHints } from "../presentation/command-hints.ts";
import type { CommandProblemOutput } from "../presentation/command-problem-output.ts";
import type { UsageEntry } from "../presentation/usage-entry.ts";
import type { CommandLine } from "./command-line.ts";
import type { Completion } from "./completion.ts";
import type { Fallback } from "./fallback.ts";
import type { Subcommand } from "./subcommand.ts";

export class PersonalityCommand {
  constructor(
    private readonly subcommands: readonly Subcommand[],
    private readonly fallback: Fallback,
    private readonly line: CommandLine,
    private readonly hints: CommandHints,
    private readonly problems: CommandProblemOutput,
  ) {}

  async run(args: string): Promise<void> {
    const { words, flags } = this.line.read(args);
    const [word = "", ...rest] = words;
    const subcommand = this.subcommands.find((each) => each.word === word);
    const usage = this.usage();
    if (flags.length > 1)
      return this.problems.report({ kind: "both scopes", flags: flags.map(({ flag }) => flag), usage });
    const [flag] = flags;
    if (flag && subcommand && !subcommand.takesScope)
      return this.problems.report({ kind: "scope not taken", word, flag: flag.flag, usage });
    const scope = flag?.scope;
    if (!subcommand) return this.fallback.run({ words, scope, usage });
    await subcommand.run({ words: rest, scope, usage });
  }

  completions(prefix: string): Completion[] {
    return [
      ...(this.fallback.completions?.() ?? []),
      ...this.subcommands
        .filter(({ word }) => word !== "")
        .map(({ word }) => ({ label: word, hint: this.hints.hint(word) })),
      ...this.line.flags.map(({ flag }) => ({ label: flag, hint: this.hints.flagHint(flag) })),
    ].filter(({ label }) => label.startsWith(prefix));
  }

  private usage(): UsageEntry[] {
    const flags = this.line.flags.map(({ flag }) => flag);
    return this.subcommands.map(({ word, takesScope }) => ({ word, flags: takesScope ? flags : [] }));
  }
}

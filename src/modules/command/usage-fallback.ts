import type { CommandProblemOutput } from "../presentation/command-problem-output.ts";
import type { Completion } from "./completion.ts";
import type { Fallback } from "./fallback.ts";
import type { PersonalityListing } from "./personality-listing.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export class UsageFallback implements Fallback {
  readonly takesScope = false;

  constructor(
    private readonly listing: PersonalityListing,
    private readonly problems: CommandProblemOutput,
  ) {}

  async run({ words: [word = ""], usage }: SubcommandInput): Promise<void> {
    this.problems.report({ kind: "unknown subcommand", word, usage });
  }

  completions(): Completion[] {
    return this.listing.list().map(({ name, description }) => ({ label: name, hint: description ?? "" }));
  }
}

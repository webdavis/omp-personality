const SUBCOMMAND_HINTS: Record<string, string> = {
  show: "Show the personality in use",
  off: "Go back to omp's own personality",
  on: "Turn the personality used before off back on",
  edit: "Open a personality in your editor",
};

const FLAG_HINTS: Record<string, string> = {
  "--project": "This project's personality",
  "--user": "Your personality in every project",
};

export class CommandHints {
  readonly description = "Pick a personality for this session, or choose one by name";

  hint(word: string): string {
    return SUBCOMMAND_HINTS[word] ?? "";
  }

  flagHint(flag: string): string {
    return FLAG_HINTS[flag] ?? "";
  }
}

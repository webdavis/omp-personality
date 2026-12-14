const SUBCOMMAND_HINTS: Record<string, string> = {
  show: "Show the personality in use",
  off: "Go back to omp's own personality",
  on: "Turn the personality used before off back on",
  edit: "Open a personality in your editor",
};

const SAVE_HINTS: Record<string, string> = {
  "--project": "Save it for this project",
  "--user": "Save it for you, in every project",
};

const REMOVE_HINTS: Record<string, string> = {
  "--project": "Remove the personality saved for this project",
  "--user": "Remove the personality saved for you",
};

export class CommandHints {
  readonly description = "Pick a personality for this session, or choose one by name";

  hint(word: string): string {
    return SUBCOMMAND_HINTS[word] ?? "";
  }

  flagHint(word: string | undefined, flag: string): string {
    return (word === "off" ? REMOVE_HINTS : SAVE_HINTS)[flag] ?? "";
  }
}

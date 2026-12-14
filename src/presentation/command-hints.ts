const SUBCOMMAND_HINTS: Record<string, string> = {
  show: "Show the personality in use, with its file and full text",
  off: "Use omp's own personality in this session",
  on: "Use the personality in use before off again",
  edit: "Open a personality in your editor; a shipped one is copied to your folder first",
  eval: "Score a personality with the model in use: a review, then its replies to test prompts",
};

const SAVE_HINTS: Record<string, string> = {
  "--project": "Save it for this project",
  "--user": "Save it for you, in every project",
};

const REMOVE_HINTS: Record<string, string> = {
  "--project": "Remove the personality saved for this project",
  "--user": "Remove the personality saved for you",
};

const OPTION_HINTS: Record<string, string> = {
  "--limit": "How many test prompts to use; 5 if not given",
};

const PLACES: Record<string, string> = {
  project: "this project",
  user: "your folder",
  shipped: "shipped",
};

export class CommandHints {
  readonly description = "Choose the agent's personality: pick from a list, or name one";

  hint(word: string): string {
    return SUBCOMMAND_HINTS[word] ?? "";
  }

  nameHint(description: string | undefined, place: string): string {
    return description ? `${description} (${PLACES[place]})` : `(${PLACES[place]})`;
  }

  flagHint(word: string | undefined, flag: string): string {
    return OPTION_HINTS[flag] ?? (word === "off" ? REMOVE_HINTS : SAVE_HINTS)[flag] ?? "";
  }
}

import type { Expected, News, Problem } from "./notice.ts";

const PREFIX = "omp-personality: ";

export const PICKER_TITLE = `${PREFIX}choose a personality for this session`;

const DEFAULT_OF_SCOPE = { user: "your default", project: "this project's default" };

const WORDS_FOR: Record<Expected, string> = {
  personality: "a personality's name",
  colour: "the name of a colour in omp's theme",
  boolean: "true or false",
  count: "a whole number above 0",
};

export function textOf(notice: Problem | News): string {
  return `${PREFIX}${wordsOf(notice)}`;
}

function wordsOf(notice: Problem | News): string {
  switch (notice.kind) {
    case "unreadable file":
      return `${notice.path} cannot be read, so it is skipped: ${notice.reason}`;
    case "unreadable folder":
      return `${notice.path} cannot be read, so its personalities are skipped: ${notice.reason}`;
    case "malformed file":
      return `${notice.path} is malformed, so it is skipped: ${notice.reason}`;
    case "unreadable settings":
      return `${notice.from} cannot be read, so its settings are skipped: ${notice.reason}`;
    case "unsaved default":
      return `${DEFAULT_OF_SCOPE[notice.scope]} cannot be saved in ${notice.from}, so nothing changes: ${notice.reason}`;
    case "invalid setting":
      return `${notice.setting} in ${notice.from} must be ${WORDS_FOR[notice.expected]}, so it is skipped.`;
    case "missing default":
      return `there is no personality named "${notice.name}", so ${DEFAULT_OF_SCOPE[notice.scope]} is skipped.`;
    case "no personality block":
      return `omp's prompt has no personality to swap, so ${notice.name} cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default`;
    case "unknown colour":
      return `statusColor ${notice.colour} is no colour in omp's theme, so the chip is drawn in accent.`;
    case "unknown option":
      return `/personality has no option "${notice.option}". Use --save or --project.`;
    case "both scopes":
      return "use one of --save or --project, not both.";
    case "option after subcommand":
      return `${notice.subcommand} takes no option.`;
    case "no name":
      return `name a personality${notice.editing ? " to edit" : ""}. ${choicesOf(notice.choices)}`;
    case "unknown name":
      return `there is no personality named "${notice.name}". ${choicesOf(notice.choices)}`;
    case "nothing to turn on":
      return "no personality was on before, so nothing changes.";
    case "no editor":
      return "set $VISUAL or $EDITOR to the editor to open personalities in.";
    case "no screen":
      return "omp has no screen here to open an editor on.";
    case "editor failed":
      return `the editor exited with code ${notice.exitCode}, and ${notice.path} keeps whatever it saved.`;
    case "applies":
      return `${notice.name} applies from your next message${notice.savedAs ? `, and is now ${DEFAULT_OF_SCOPE[notice.savedAs]}` : ""}.`;
    case "off":
      return `off. omp's own personality applies from your next message${notice.cleared ? `, and ${DEFAULT_OF_SCOPE[notice.cleared]} is cleared` : ""}.`;
    case "off in use":
      return "off. omp's own personality is in use.";
    case "in use":
      return `${notice.name} is in use, from ${notice.path}:\n\n${notice.text}`;
    case "closed":
      return `closed ${notice.path}. Changes to ${notice.name} apply from your next message.`;
  }
}

function choicesOf(choices: readonly string[]): string {
  return `Choose one of: ${choices.join(", ")}.`;
}

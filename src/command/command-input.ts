import type { Problem } from "../notices/notice.ts";
import type { Scope } from "../settings/settings.ts";

export type CommandInput =
  | { name: string; save?: Scope }
  | { off: true; save?: Scope }
  | { on: true }
  | { show: true }
  | { edit: string }
  | { problem: Problem };

const SCOPE_OF_FLAG: Record<string, Scope> = { "--save": "user", "--project": "project" };

const SUBCOMMANDS = ["off", "on", "show", "edit"];

export function commandInputOf(args: string, names: readonly string[]): CommandInput {
  const words = args
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "");
  const flags = words.filter((word) => word.startsWith("--"));
  const input = words.filter((word) => !word.startsWith("--")).join(" ");
  const unknown = flags.find((flag) => !(flag in SCOPE_OF_FLAG));
  if (unknown) return { problem: { kind: "unknown option", option: unknown } };
  if (flags.length > 1) return { problem: { kind: "both scopes" } };
  const save = flags[0] === undefined ? {} : { save: SCOPE_OF_FLAG[flags[0]]! };
  const quoted = /^"(.*)"$/.exec(input)?.[1];
  if (quoted !== undefined) return nameInputOf(quoted, names, save);
  if (input === "off") return { off: true, ...save };
  const [subcommand = ""] = input.split(" ");
  if (["on", "show", "edit"].includes(subcommand) && flags.length > 0)
    return { problem: { kind: "option after subcommand", subcommand } };
  if (input === "on") return { on: true };
  if (input === "show") return { show: true };
  if (subcommand === "edit") return editInputOf(input.slice("edit ".length), names);
  return nameInputOf(input, names, save);
}

function nameInputOf(name: string, names: readonly string[], save: { save?: Scope }): CommandInput {
  if (names.includes(name)) return { name, ...save };
  const typed = names.map((each) => (SUBCOMMANDS.includes(each) ? `"${each}"` : each));
  return { problem: nameProblemOf(name, [...typed, "off", "on"], false) };
}

function editInputOf(name: string, names: readonly string[]): CommandInput {
  if (names.includes(name)) return { edit: name };
  return { problem: nameProblemOf(name, names, true) };
}

function nameProblemOf(name: string, choices: readonly string[], editing: boolean): Problem {
  if (name === "") return { kind: "no name", choices, editing };
  return { kind: "unknown name", name, choices };
}

import type { Personality } from "../catalog/personality.ts";
import type { Problem } from "../notices/notice.ts";
import type { Scope } from "../settings/settings.ts";
import type { PickerOption } from "./picker.ts";

export type CommandInput =
  | { name: string; save?: Scope }
  | { off: true; save?: Scope }
  | { on: true }
  | { show: true }
  | { edit: string }
  | { problem: Problem };

export interface Completion {
  value: string;
  label: string;
  description?: string;
}

type Candidate = Omit<Completion, "value">;

const OFF = { word: "off", description: "Go back to omp's own personality", picked: "omp's own personality" };
const ON = { word: "on", description: "Turn the personality used before off back on" };
const SHOW = { word: "show", description: "Show the personality in use" };
const EDIT = { word: "edit", description: "Open a personality in your editor", takes: "<name>" };

const SUBCOMMANDS: readonly { word: string; description: string; takes?: string }[] = [OFF, ON, SHOW, EDIT];
const CHOICES = [OFF.word, ON.word];

const OPTIONS: readonly { flag: string; scope: Scope; description: string }[] = [
  { flag: "--save", scope: "user", description: "Also change your default" },
  { flag: "--project", scope: "project", description: "Also change this project's default" },
];

const USAGES = ["<name>", ...SUBCOMMANDS.map(({ word, takes }) => (takes ? `${word} ${takes}` : word))];

export const COMMAND_DESCRIPTION = `Swap omp's personality for this session: /personality ${USAGES.slice(0, -1).join(", ")} or ${USAGES.at(-1)}`;

export function commandInputOf(args: string, names: readonly string[]): CommandInput {
  const words = args
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "");
  const flags = words.filter((word) => word.startsWith("--"));
  const input = words.filter((word) => !word.startsWith("--")).join(" ");
  const unknown = flags.find((flag) => !OPTIONS.some((option) => option.flag === flag));
  if (unknown) return { problem: { kind: "unknown option", option: unknown } };
  if (flags.length > 1) return { problem: { kind: "both scopes" } };
  const scope = OPTIONS.find(({ flag }) => flag === flags[0])?.scope;
  const save = scope ? { save: scope } : {};
  const quoted = /^"(.*)"$/.exec(input)?.[1];
  if (quoted !== undefined) return nameInputOf(quoted, names, save);
  if (input === OFF.word) return { off: true, ...save };
  const [subcommand = ""] = input.split(" ");
  if ([ON.word, SHOW.word, EDIT.word].includes(subcommand) && flags.length > 0)
    return { problem: { kind: "option after subcommand", subcommand } };
  if (input === ON.word) return { on: true };
  if (input === SHOW.word) return { show: true };
  if (subcommand === EDIT.word) return editInputOf(input.slice(`${EDIT.word} `.length), names);
  return nameInputOf(input, names, save);
}

export function argumentCompletionsOf(prefix: string, personalities: readonly Personality[]): Completion[] {
  const typed = prefix.slice(prefix.lastIndexOf(" ") + 1);
  const before = prefix.slice(0, prefix.length - typed.length);
  return candidatesAfter(before.trim(), personalities)
    .filter(({ label }) => label.startsWith(typed) || label.startsWith(`"${typed}`))
    .map((candidate) => ({ value: `${before}${candidate.label} `, ...candidate }));
}

export function pickerOptionsOf(personalities: readonly Personality[]): PickerOption<CommandInput>[] {
  return [
    ...personalities.map(({ name, description }) => ({ label: name, description, value: { name } })),
    { label: OFF.picked, value: { off: true } },
  ];
}

function nameInputOf(name: string, names: readonly string[], save: { save?: Scope }): CommandInput {
  if (names.includes(name)) return { name, ...save };
  return { problem: nameProblemOf(name, [...names.map(typedNameOf), ...CHOICES], false) };
}

function editInputOf(name: string, names: readonly string[]): CommandInput {
  if (names.includes(name)) return { edit: name };
  return { problem: nameProblemOf(name, names, true) };
}

function nameProblemOf(name: string, choices: readonly string[], editing: boolean): Problem {
  if (name === "") return { kind: "no name", choices, editing };
  return { kind: "unknown name", name, choices };
}

function candidatesAfter(before: string, personalities: readonly Personality[]): Candidate[] {
  const named = personalities.map(({ name, description }) => ({ label: name, description }));
  const typed = named.map(({ label, description }) => ({ label: typedNameOf(label), description }));
  if (before === "") return [...typed, ...SUBCOMMANDS.map(({ word, description }) => ({ label: word, description }))];
  if (before === EDIT.word) return named;
  if (before === OFF.word || typed.some(({ label }) => label === before))
    return OPTIONS.map(({ flag, description }) => ({ label: flag, description }));
  return [];
}

function typedNameOf(name: string): string {
  return SUBCOMMANDS.some(({ word }) => word === name) ? `"${name}"` : name;
}

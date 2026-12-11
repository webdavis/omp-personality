import type { Scope } from "../settings/settings.ts";

export type CommandInput =
  | { name: string; save?: Scope }
  | { off: true; save?: Scope }
  | { on: true }
  | { show: true }
  | { edit: string }
  | { problem: string };

const SCOPE_OF_FLAG: Record<string, Scope> = { "--save": "user", "--project": "project" };

export function commandInputOf(args: string, names: readonly string[]): CommandInput {
  const words = args
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "");
  const flags = words.filter((word) => word.startsWith("--"));
  const input = words.filter((word) => !word.startsWith("--")).join(" ");
  const unknown = flags.find((flag) => !(flag in SCOPE_OF_FLAG));
  if (unknown) return { problem: `omp-personality: /personality has no option "${unknown}". Use --save or --project.` };
  if (flags.length > 1) return { problem: "omp-personality: use one of --save or --project, not both." };
  const save = flags[0] === undefined ? {} : { save: SCOPE_OF_FLAG[flags[0]]! };
  if (input === "off") return { off: true, ...save };
  const [subcommand = ""] = input.split(" ");
  if (["on", "show", "edit"].includes(subcommand) && flags.length > 0)
    return { problem: `omp-personality: ${subcommand} takes no option.` };
  if (input === "on") return { on: true };
  if (input === "show") return { show: true };
  if (subcommand === "edit") return editInputOf(input.slice("edit ".length), names);
  if (names.includes(input)) return { name: input, ...save };
  const choices = `Choose one of: ${[...names, "off", "on"].join(", ")}.`;
  if (input === "") return { problem: `omp-personality: name a personality. ${choices}` };
  return { problem: `omp-personality: there is no personality named "${input}". ${choices}` };
}

function editInputOf(name: string, names: readonly string[]): CommandInput {
  if (names.includes(name)) return { edit: name };
  const choices = `Choose one of: ${names.join(", ")}.`;
  if (name === "") return { problem: `omp-personality: name a personality to edit. ${choices}` };
  return { problem: `omp-personality: there is no personality named "${name}". ${choices}` };
}

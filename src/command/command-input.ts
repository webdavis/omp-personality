import type { Scope } from "../settings/settings.ts";

export type CommandInput =
  { name: string; save?: Scope } | { off: true; save?: Scope } | { on: true } | { problem: string };

const SCOPE_OF_FLAG: Record<string, Scope> = { "--save": "user", "--project": "project" };

export function commandInputOf(args: string, names: readonly string[]): CommandInput {
  const words = args
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "");
  const flag = words.find((word) => word.startsWith("--"));
  const input = words.filter((word) => word !== flag).join(" ");
  const save = flag === undefined ? {} : { save: SCOPE_OF_FLAG[flag]! };
  if (input === "off") return { off: true, ...save };
  if (input === "on") return { on: true };
  if (names.includes(input)) return { name: input, ...save };
  const choices = `Choose one of: ${[...names, "off", "on"].join(", ")}.`;
  if (input === "") return { problem: `omp-personality: name a personality. ${choices}` };
  return { problem: `omp-personality: there is no personality named "${input}". ${choices}` };
}

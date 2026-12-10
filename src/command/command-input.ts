export type CommandInput = { name: string } | { off: true } | { on: true } | { problem: string };

export function commandInputOf(args: string, names: readonly string[]): CommandInput {
  const input = args.trim();
  if (input === "off") return { off: true };
  if (input === "on") return { on: true };
  if (names.includes(input)) return { name: input };
  return {
    problem: `omp-personality: there is no personality named "${input}". Choose one of: ${[...names, "off", "on"].join(", ")}.`,
  };
}

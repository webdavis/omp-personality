export type CommandInput = { name: string } | { off: true } | { on: true };

export function commandInputOf(args: string, _names: readonly string[]): CommandInput {
  const input = args.trim();
  if (input === "off") return { off: true };
  if (input === "on") return { on: true };
  return { name: input };
}

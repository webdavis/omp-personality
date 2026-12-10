export type CommandInput = { name: string };

export function commandInputOf(args: string, _names: readonly string[]): CommandInput {
  return { name: args.trim() };
}

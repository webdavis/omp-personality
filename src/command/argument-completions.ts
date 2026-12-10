import type { Personality } from "../catalog/personality.ts";

export interface Completion {
  value: string;
  label: string;
  description?: string;
}

const SUBCOMMANDS = [
  { label: "off", description: "Go back to omp's own personality" },
  { label: "on", description: "Turn the personality used before off back on" },
  { label: "show", description: "Show the personality in use" },
  { label: "edit", description: "Open a personality in your editor" },
];

const OPTIONS = [
  { label: "--save", description: "Also change your default" },
  { label: "--project", description: "Also change this project's default" },
];

export function argumentCompletionsOf(prefix: string, personalities: readonly Personality[]): Completion[] {
  const typed = prefix.slice(prefix.lastIndexOf(" ") + 1);
  const before = prefix.slice(0, prefix.length - typed.length);
  return candidatesAfter(before.trim(), personalities)
    .filter(({ label }) => label.startsWith(typed) || label.startsWith(`"${typed}`))
    .map((candidate) => ({ value: `${before}${candidate.label} `, ...candidate }));
}

function candidatesAfter(before: string, personalities: readonly Personality[]): Omit<Completion, "value">[] {
  const named = personalities.map(({ name, description }) => ({ label: name, description }));
  const quoted = named.map(({ label, description }) => ({
    label: SUBCOMMANDS.some((subcommand) => subcommand.label === label) ? `"${label}"` : label,
    description,
  }));
  if (before === "") return [...quoted, ...SUBCOMMANDS];
  if (before === "edit") return named;
  if (before === "off" || quoted.some(({ label }) => label === before)) return OPTIONS;
  return [];
}

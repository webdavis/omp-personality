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

export function argumentCompletionsOf(prefix: string, personalities: readonly Personality[]): Completion[] {
  const named = personalities.map(({ name, description }) => ({ label: name, description }));
  return [...named, ...SUBCOMMANDS]
    .filter(({ label }) => label.startsWith(prefix))
    .map((candidate) => ({ value: `${candidate.label} `, ...candidate }));
}

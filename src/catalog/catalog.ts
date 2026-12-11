import { type Personality, SOURCES_FIRST_WINS } from "./personality.ts";

export function catalogOf(personalities: readonly Personality[]): Personality[] {
  const byName = new Map<string, Personality>();
  for (const source of SOURCES_FIRST_WINS)
    for (const personality of personalities)
      if (personality.source === source && !byName.has(personality.name)) byName.set(personality.name, personality);
  return [...byName.values()].sort((one, other) => one.name.localeCompare(other.name));
}

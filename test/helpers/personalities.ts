import type { Personality, Source } from "../../src/catalog/personality.ts";

export function aPersonality(name: string, source: Source = "bundled"): Personality {
  return { name, text: `The ${name} personality.`, path: `/${source}/${name}.md`, source };
}

import type { Frontmatter } from "./frontmatter.ts";
import type { Personality, PersonalityFile } from "./personality.ts";

export type ParsedPersonality = { personality: Personality };

export function parsedPersonalityOf(file: PersonalityFile, frontmatter: Frontmatter): ParsedPersonality {
  const { fields, body } = frontmatter(file.text);
  return { personality: { name: fields.name as string, text: body, path: file.path, source: file.source } };
}

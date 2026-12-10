import type { Frontmatter } from "./frontmatter.ts";
import type { Personality, PersonalityFile } from "./personality.ts";

export type ParsedPersonality = { personality: Personality };

export function parsedPersonalityOf(file: PersonalityFile, frontmatter: Frontmatter): ParsedPersonality {
  const { fields, body } = frontmatter(file.text);
  const name = (fields.name as string | undefined) ?? fileNameOf(file.path);
  return { personality: { name, text: body, path: file.path, source: file.source } };
}

function fileNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
}

import type { Frontmatter } from "./frontmatter.ts";
import type { Personality, PersonalityFile } from "./personality.ts";

export type ParsedPersonality = { personality: Personality } | { problem: string };

export function parsedPersonalityOf(file: PersonalityFile, frontmatter: Frontmatter): ParsedPersonality {
  try {
    const { fields, body } = frontmatter(file.text);
    const name = (fields.name as string | undefined) ?? fileNameOf(file.path);
    return { personality: { name, text: body, path: file.path, source: file.source } };
  } catch (error) {
    return { problem: `omp-personality: ${file.path} is malformed, so it is skipped: ${(error as Error).message}` };
  }
}

function fileNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
}

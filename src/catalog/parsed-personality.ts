import type { Frontmatter } from "./frontmatter.ts";
import type { Personality, PersonalityFile } from "./personality.ts";

export type ParsedPersonality = { personality: Personality } | { problem: string };

export function parsedPersonalityOf(file: PersonalityFile, frontmatter: Frontmatter): ParsedPersonality {
  try {
    const { fields, body } = frontmatter(file.text);
    const name = textOf(fields, "name") ?? fileNameOf(file.path);
    const description = textOf(fields, "description");
    const reminder = oneLineOf(fields, "reminder");
    const models = fields.models as string[] | undefined;
    return {
      personality: { name, description, reminder, models, text: body.trim(), path: file.path, source: file.source },
    };
  } catch (error) {
    return { problem: `omp-personality: ${file.path} is malformed, so it is skipped: ${(error as Error).message}` };
  }
}

function textOf(fields: Record<string, unknown>, name: string): string | undefined {
  const value = fields[name];
  if (value === undefined || typeof value === "string") return value;
  throw new Error(`${name} must be text`);
}

function oneLineOf(fields: Record<string, unknown>, name: string): string | undefined {
  const text = textOf(fields, name);
  if (text?.includes("\n")) throw new Error(`${name} must be one line`);
  return text;
}

function fileNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
}

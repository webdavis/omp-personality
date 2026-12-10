import type { Problem } from "../notices/notice.ts";
import type { Frontmatter } from "./frontmatter.ts";
import type { Personality, PersonalityFile } from "./personality.ts";

export type ParsedPersonality = { personality: Personality } | { problem: Problem };

export function parsedPersonalityOf(file: PersonalityFile, frontmatter: Frontmatter): ParsedPersonality {
  try {
    const { fields, body } = frontmatter(file.text);
    const name = textOf(fields, "name") ?? fileNameOf(file.path);
    const description = textOf(fields, "description");
    const reminder = oneLineOf(fields, "reminder");
    const models = modelsOf(fields);
    return {
      personality: { name, description, reminder, models, text: body.trim(), path: file.path, source: file.source },
    };
  } catch (error) {
    return { problem: { kind: "malformed file", path: file.path, reason: (error as Error).message } };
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

function modelsOf(fields: Record<string, unknown>): string[] | undefined {
  const { models } = fields;
  if (models === undefined) return undefined;
  if (Array.isArray(models) && models.every((model) => typeof model === "string")) return models;
  throw new Error("models must be a list of model ids");
}

function fileNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
}

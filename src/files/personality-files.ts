import { join } from "node:path";
import type { Problem } from "../personality/problem.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFile } from "./personality-file.ts";
import { descriptionOf, modelsOf, reminderOf } from "./personality-fields.ts";
import { PERSONALITY_NAME, SUBCOMMAND_NAMES } from "./personality-name.ts";
import { RejectedFile } from "./rejected-file.ts";

export type PersonalityFileRead = { file: PersonalityFile } | { problem: Problem } | { missing: true };

export class PersonalityFiles {
  constructor(
    private readonly reads: FileReads,
    private readonly parser: FrontmatterParser,
  ) {}

  read(folder: string, name: string): PersonalityFileRead {
    if (!PERSONALITY_NAME.test(name)) return { problem: { kind: "invalid name", name } };
    const path = join(folder, `${name}.md`);
    let text: string;
    try {
      text = this.reads.read(path);
    } catch (error) {
      if (error instanceof RejectedFile) return { problem: { kind: "malformed file", path, reason: error.message } };
      const { code, message } = error as NodeJS.ErrnoException;
      if (code === "ENOENT") return { missing: true };
      return { problem: { kind: "unreadable file", path, reason: code ?? message } };
    }
    try {
      if (SUBCOMMAND_NAMES.includes(name)) throw new Error(`${name} is the name of a /personality subcommand`);
      const { fields, body } = this.parser.parse(text);
      return {
        file: {
          name,
          path,
          text,
          body,
          description: descriptionOf(fields),
          reminder: reminderOf(fields),
          models: modelsOf(fields),
        },
      };
    } catch (error) {
      return { problem: { kind: "malformed file", path, reason: (error as Error).message } };
    }
  }
}

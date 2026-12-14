import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Personality } from "../personality/personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class FilePersonalityStore implements PersonalityStore {
  constructor(
    private readonly folders: PersonalityFolders,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  async retrieve(name: string): Promise<Personality | undefined> {
    const text = await readFile(join(this.folders.user(), `${name}.md`), "utf8").catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
        return undefined;
      },
    );
    if (text === undefined) return undefined;
    const { fields, body } = this.parser.parse(text);
    return { name, instructions: body.trim(), reminder: fields.reminder as string };
  }
}

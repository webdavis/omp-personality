import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Personality } from "../personality/personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class FilePersonalityStore implements PersonalityStore {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly shippedFolder: string,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  async retrieve(name: string): Promise<Personality | undefined> {
    for (const folder of [this.folders.project(this.currentFolder()), this.folders.user(), this.shippedFolder]) {
      const text = await textOf(join(folder, `${name}.md`));
      if (text === undefined) continue;
      const { fields, body } = this.parser.parse(text);
      return { name, instructions: body.trim(), reminder: fields.reminder as string };
    }
    return undefined;
  }
}

function textOf(path: string): Promise<string | undefined> {
  return readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
    return undefined;
  });
}

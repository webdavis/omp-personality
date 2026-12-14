import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Personality } from "../personality/personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";
import { PERSONALITY_NAME } from "./personality-name.ts";

export class FilePersonalityStore implements PersonalityStore {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly shippedFolder: string,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  async retrieve(name: string): Promise<Personality | undefined> {
    if (!PERSONALITY_NAME.test(name)) {
      this.reporter.report({ kind: "invalid name", name });
      return undefined;
    }
    for (const folder of [this.folders.project(this.currentFolder()), this.folders.user(), this.shippedFolder]) {
      const path = join(folder, `${name}.md`);
      const text = await this.textOf(path);
      if (text === undefined) continue;
      try {
        const { fields, body } = this.parser.parse(text);
        return { name, path, instructions: body.trim(), reminder: reminderOf(fields) };
      } catch (error) {
        this.reporter.report({ kind: "malformed file", path, reason: (error as Error).message });
      }
    }
    return undefined;
  }

  private textOf(path: string): Promise<string | undefined> {
    return readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT")
        this.reporter.report({ kind: "unreadable file", path, reason: error.code ?? error.message });
      return undefined;
    });
  }
}

function reminderOf({ reminder }: Record<string, unknown>): string | undefined {
  if (reminder === undefined || (typeof reminder === "string" && !reminder.includes("\n"))) return reminder;
  throw new Error("reminder must be one line of text");
}

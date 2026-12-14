import { join } from "node:path";
import type { Personality } from "../personality/personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";
import { PERSONALITY_NAME } from "./personality-name.ts";

export class FilePersonalityStore implements PersonalityStore {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly shippedFolder: string,
    private readonly parser: FrontmatterParser,
    private readonly reads: FileReads,
    private readonly reporter: ProblemReporter,
  ) {}

  async retrieve(name: string): Promise<Personality | undefined> {
    if (!PERSONALITY_NAME.test(name)) {
      this.reporter.report({ kind: "invalid name", name });
      return undefined;
    }
    let skipped = false;
    for (const folder of [this.folders.project(this.currentFolder()), this.folders.user(), this.shippedFolder]) {
      const path = join(folder, `${name}.md`);
      const read = this.textOf(path);
      if ("error" in read) {
        if (read.error.code === "ENOENT") continue;
        this.reporter.report({ kind: "unreadable file", path, reason: read.error.code ?? read.error.message });
        skipped = true;
        continue;
      }
      try {
        const { fields, body } = this.parser.parse(read.text);
        return { name, path, instructions: body.trim(), reminder: reminderOf(fields) };
      } catch (error) {
        this.reporter.report({ kind: "malformed file", path, reason: (error as Error).message });
        skipped = true;
      }
    }
    if (!skipped) this.reporter.report({ kind: "missing name", name });
    return undefined;
  }

  private textOf(path: string): { text: string } | { error: NodeJS.ErrnoException } {
    try {
      return { text: this.reads.read(path) };
    } catch (error) {
      return { error: error as NodeJS.ErrnoException };
    }
  }
}

function reminderOf({ reminder }: Record<string, unknown>): string | undefined {
  if (reminder === undefined || (typeof reminder === "string" && !reminder.includes("\n"))) return reminder;
  throw new Error("reminder must be one line of text");
}

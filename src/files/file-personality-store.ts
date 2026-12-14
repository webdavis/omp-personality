import type { Personality } from "../personality/personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";
import { PERSONALITY_NAME } from "./personality-name.ts";
import { PersonalityFiles } from "./personality-files.ts";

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
    const files = new PersonalityFiles(this.reads, this.parser);
    let skipped = false;
    for (const folder of [this.folders.project(this.currentFolder()), this.folders.user(), this.shippedFolder]) {
      const read = files.read(folder, name);
      if ("missing" in read) continue;
      if ("problem" in read) {
        this.reporter.report(read.problem);
        skipped = true;
        continue;
      }
      const { body, reminder, path } = read.file;
      return { name, path, instructions: body.replace(/<!--[\s\S]*?-->\n?/g, "").trim(), reminder };
    }
    if (!skipped) this.reporter.report({ kind: "missing name", name });
    return undefined;
  }
}

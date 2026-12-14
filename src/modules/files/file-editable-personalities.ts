import { basename, join } from "node:path";
import type { EditablePersonalities } from "../command/editable-personalities.ts";
import type { ListedPersonality } from "../command/listed-personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FileReads } from "./file-reads.ts";
import type { FileWrites } from "./file-writes.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import { descriptionOf, modelsOf, reminderOf } from "./personality-fields.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class FileEditablePersonalities implements EditablePersonalities {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly reads: FileReads,
    private readonly writes: FileWrites,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  async editablePath(listed: ListedPersonality): Promise<string | undefined> {
    if (listed.place !== "shipped") return listed.path;
    const folder = this.folders.user();
    const copy = join(folder, basename(listed.path));
    try {
      await this.writes.makeFolder(folder);
      await this.writes.write(copy, this.reads.read(listed.path));
      return copy;
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "uncopied personality", path: listed.path, reason: code ?? message });
      await this.writes.remove(copy).catch(() => {});
      return undefined;
    }
  }

  check(path: string): boolean {
    try {
      const { fields } = this.parser.parse(this.reads.read(path));
      reminderOf(fields);
      descriptionOf(fields);
      modelsOf(fields);
      return true;
    } catch (error) {
      this.reporter.report({ kind: "malformed file", path, reason: (error as Error).message });
      return false;
    }
  }
}

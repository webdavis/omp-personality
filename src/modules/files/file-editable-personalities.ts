import type { EditablePersonalities } from "../command/editable-personalities.ts";
import type { ListedPersonality } from "../command/listed-personality.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FileReads } from "./file-reads.ts";
import type { FileWrites } from "./file-writes.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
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
    return listed.path;
  }

  check(_path: string): boolean {
    return true;
  }
}

import type { ModelClaim } from "../model-scope/model-claim.ts";
import type { ModelLists } from "../model-scope/model-lists.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { Scope } from "../personality/scope.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";
import { PersonalityFiles } from "./personality-files.ts";

export class FileModelLists implements ModelLists {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly scope: Scope,
    private readonly reads: FileReads,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  claims(): ModelClaim[] {
    const project = this.folders.project(this.currentFolder());
    const folder = this.scope === "project" ? project : this.folders.user();
    const files = new PersonalityFiles(this.reads, this.parser);
    return this.namesIn(folder)
      .filter((file) => file.endsWith(".md"))
      .flatMap((file) => {
        const read = files.read(folder, file.slice(0, -".md".length));
        if ("problem" in read) this.reporter.report(read.problem);
        if (!("file" in read) || read.file.models === undefined) return [];
        const { name, models } = read.file;
        return this.scope === "user" && "file" in files.read(project, name) ? [] : [{ name, models }];
      });
  }

  private namesIn(folder: string): string[] {
    try {
      return this.reads.list(folder);
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      if (code !== "ENOENT") this.reporter.report({ kind: "unreadable folder", path: folder, reason: code ?? message });
      return [];
    }
  }
}

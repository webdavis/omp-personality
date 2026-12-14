import { join } from "node:path";
import type { ModelClaim } from "../model-scope/model-claim.ts";
import type { ModelLists } from "../model-scope/model-lists.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { Scope } from "../personality/scope.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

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
    const folder = this.scope === "project" ? this.folders.project(this.currentFolder()) : this.folders.user();
    return this.namesIn(folder)
      .filter((file) => file.endsWith(".md"))
      .flatMap((file) => {
        const { fields } = this.parser.parse(this.reads.read(join(folder, file)));
        const path = join(folder, file);
        const { models } = fields;
        if (models === undefined) return [];
        if (!Array.isArray(models) || !models.every((model) => typeof model === "string")) {
          this.reporter.report({ kind: "malformed file", path, reason: "models must be a list of model ids" });
          return [];
        }
        return [{ name: file.slice(0, -".md".length), models }];
      });
  }

  private namesIn(folder: string): string[] {
    try {
      return this.reads.list(folder);
    } catch {
      return [];
    }
  }
}
